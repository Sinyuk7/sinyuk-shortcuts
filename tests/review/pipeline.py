"""Local RGB JPEG diagnostic. Run only on modest-size review fixtures."""
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import subprocess
import sys

import numpy as np
from PIL import Image, ImageCms, ImageOps


def stats(label, actual, ref):
    diff = np.abs(actual.astype(int) - ref)
    peak = diff.max(axis=2)
    grid = [[round(float((part > 8).mean()*100), 3) for part in np.array_split(row, 3, 1)]
            for row in np.array_split(peak, 3)]
    print(label, round(float(diff.mean()), 4), *np.percentile(peak, [95, 99]), peak.max(),
          *(round(float((peak > t).mean()*100), 4) for t in [2, 8, 32]), grid)
    return peak


def compare(folder, filename, limit, profile):
    payload = Path(filename).read_bytes()
    original = Image.open(BytesIO(payload))
    assert original.format == 'JPEG' and original.mode == 'RGB'
    raw = ImageOps.exif_transpose(original)
    icc = raw.info.get('icc_profile')
    srgb = ImageCms.createProfile('sRGB')
    normalized = ImageCms.profileToProfile(raw, BytesIO(icc), srgb) if icc else raw.copy()
    (folder/'source.jpg').write_bytes(payload)
    # Disable only APP2 ICC signatures; preserve EXIF, sampling and entropy stream.
    stripped = payload
    for marker, block in original.applist:
        if marker == 'APP2' and block.startswith(b'ICC_PROFILE\0'):
            stripped = stripped.replace(block, b'X'+block[1:], 1)
    (folder/'untagged.jpg').write_bytes(stripped)
    raw.save(folder/'tagged.png', icc_profile=icc)
    normalized.save(folder/'normalized.png', icc_profile=None)
    scale = min(1, limit/max(raw.size))
    w, h = [max(1, int(n*scale+0.5)) for n in raw.size]
    reference = normalized.resize((w, h), Image.Resampling.LANCZOS)
    print(filename, hashlib.sha256(payload).hexdigest(), raw.size, (w,h))
    subprocess.run(['node', str(Path(__file__).with_suffix('.mjs')), str(folder), str(limit)], check=True)

    def cms(im):
        return np.asarray(ImageCms.profileToProfile(im, profile, srgb))

    rgb = np.asarray(reference).astype(float)
    r,g,b = rgb.transpose(2,0,1)
    s = rgb / 255
    y = np.where(s <= .04045, s/12.92, ((s+.055)/1.055)**2.4) @ [.2126,.7152,.0722]
    gray = np.rint(255*np.where(y <= .0031308, y*12.92, 1.055*y**(1/2.4)-.055)).astype(int)
    for engine in ['webkit','chromium']:
        print(engine, 'MAE P95 P99 max %>2 %>8 %>32 grid(%>8)')

        def path(key):
            return folder / f'{engine}-{key}'

        def pixels(key, size=(w,h)):
            return np.fromfile(path(key), np.uint8).reshape(size[1],size[0],4)[:,:,:3]

        stats('decode',pixels('decode',raw.size),np.asarray(raw))
        for key in ['icc','full']:
            stats(key,pixels(key,raw.size),np.asarray(normalized))
        stats('resize',pixels('resize'),rgb)
        error = stats('working',pixels('working'),rgb)
        lut = pixels('lut')
        same = cms(Image.fromarray(pixels('working')))
        stats('lut-only',lut,same)
        stats('input-through-icc',same,cms(reference))
        peak = stats('combined',lut,cms(reference))
        if (peak>32).any():
            print('input error at combined >32: median / max',np.median(error[peak>32]),error[peak>32].max())
        for key in ['png','jpeg']:
            x = max(0,(320-w)//2)
            stats(key,np.asarray(Image.open(path(key)).convert('RGB'))[:h,x:x+w],lut)
        actual = np.fromfile(path('gray'),np.uint8).reshape(h,w).astype(int)
        neutral = np.ptp(rgb,axis=2)<=3
        masks = {'all':gray>=0,'neutral':neutral & (gray>=60) & (gray<200),
                 'white':neutral & (gray>=200),'warm':(r>g+12)&(g>b)&(r>95)&(gray<200)}
        for name, mask in masks.items():
            if not mask.any(): continue
            low = 200 if name=='white' else 0
            print(name, mask.sum(), 'max gray delta', abs(actual-gray)[mask].max(),
                  '% changed bins 5/2', *(round(float((((actual-low)//k)!=((gray-low)//k))[mask].mean()*100),4) for k in [5,2]))


if __name__ == '__main__':
    for photo in sys.argv[3:]:
        with TemporaryDirectory() as tmp:
            compare(Path(tmp),photo,int(sys.argv[2]),sys.argv[1])
