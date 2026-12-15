## Overview

Estimate illumination from a point source at two distances.

## Usage

Measure from the light to the subject. To solve for distance enter a signed change in stops instead.

## Inputs and Outputs

Distances in metres give remaining light, change in EV and opposite power compensation. Add an initial F reading for the new reading.

## Formulas

**Distance change** · Divide the original distance d₁ by the new distance d₂ to get r. L is the remaining light fraction, N₁ and N₂ are the meter readings, and P restores the original light level.

```math
r=d_1/d_2,\quad L=r^2,\quad N_2=N_1r
```

```math
\Delta=\log_2 L,\quad P=1/L
```

**Target falloff** · Use the desired change Δ in EV to find the new distance d₂.

```math
d_2=d_1 2^{-\Delta/2}
```

## Examples

2 to 4 m leaves 25% (−2 EV), turning f/8 into f/4. Restore with 4× power (+2 EV). From 2 m, −1 EV requires 2.828 m.

## Limitations

Nearby softboxes, Para reflectors, focused beams and wall bounce can depart from this approximation. Confirm with a meter.

## References

[Inverse-square law](https://en.wikipedia.org/wiki/Inverse-square_law)
