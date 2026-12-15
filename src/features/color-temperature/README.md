## Overview

Convert reciprocal colour temperature or estimate one Rosco Cinegel correction.

## Usage

Edit either conversion field. For correction enter source and target Kelvin. Swap reverses the direction.

## Inputs and Outputs

Use positive values. Positive shifts warm the source (CTO); negative shifts cool it (CTB). Equal temperatures need no gel. The estimate uses the closest feasible listed shift in that direction.

## Formulas

```math
M=10^6/K
```

**Correction** · Subtract source Mired Mₛ from target Mired Mₜ. Add the chosen gel shift to Mₛ to estimate K′. A negative difference means the estimate is below the target Kₜ.

```math
\Delta M=M_t-M_s,\quad K'=10^6/(M_s+M_{gel})
```

```math
\Delta K=K'-K_t
```

## Examples

5600 K (178.57 Mired) to 3200 K (312.5 Mired) requires +133.93 Mired. Reverse: −133.93 Mired.

## Limitations

Single filters only, even if the weakest is too strong. No spectral, tint or white balance simulation. Verify on set.

## References

[Rosco Filter Facts: Cinegel correction filters](https://us.rosco.com/sites/default/files/content/resource/2022-10/Rosco_FilterFacts09_22.pdf)

| Strength | CTO (Mired) | CTB (Mired) |
| -------- | ----------- | ----------- |
| Full     | 3407 +167   | 3202 −131   |
| 1/2      | 3408 +81    | 3204 −68    |
| 1/4      | 3409 +42    | 3208 −30    |
| 1/8      | 3410 +20    | 3216 −12    |
