## Overview

Compare incident meter readings or match a continuous-light exposure.

## Usage

- Adjust: positive stops add light and raise the meter F number, not the lens opening. Drag the ±3 EV scale to snap to the selected step. Type a value or use − and + to go beyond the scale.
- Difference: compare A and B or enter B minus A in EV. The ratio always lists the stronger light first.
- Equivalent: choose the unknown and set the other two targets. Enter ND attenuation separately for each setup.

## Inputs and Outputs

Exact F uses the typed decimal, not tenths of a stop. Standard uses ideal third stops (5.6 means 5.657). Shutter accepts seconds or `1/125`. EV100 describes the original settings before ND. Nearest values are suggestions only.

## Formulas

**Adjust** · Start with meter reading N₁. A light change of Δ stops gives N₂.

```math
N_2=N_1 2^{\Delta/2}
```

**Difference** · Compare readings A and B. A positive Δ means B is brighter.

```math
\Delta=2\log_2(B/A)
```

**Equivalent** · Keep exposure E constant as aperture N, time t in seconds, ISO or ND in stops changes. EV100 describes the original setup before ND.

```math
E\propto ISO\,t\,2^{-ND}/N^2
```

```math
EV_{100}=\log_2(100 N^2/(t\,ISO))
```

## Examples

Exact f/9 −1 EV gives f/6.364 (nearest f/6.3). Standard f/8 is twice f/5.6 in light. At ISO 100, f/8 and 1/125 s match f/4 and 1/500 s. Adding 3 stops of ND alone requires 0.064 s.

## Limitations

Match ISO, shutter and metering conditions. JPEG brightness cannot reconstruct lighting ratios. Within sync limits normal flash exposure usually does not scale with shutter time. HSS and mixed light also need separate metering. Standard suggestions span f/1 to f/64.

## References

[Exposure value](https://en.wikipedia.org/wiki/Exposure_value) · [F-number](https://en.wikipedia.org/wiki/F-number)
