## Overview

Light adds; F numbers do not.

## Usage

Meter each light separately. Name and enable the lights in the setup. For a missing light, enable only known lights and set the target total.

## Inputs and Outputs

Exact F readings give a combined reading and percentage shares, or the required extra reading. At the target no extra light is needed; above it, reduce a known light.

## Formulas

**Combine lights** · Square each active reading Nᵢ to sum relative light S. N is the combined reading and pᵢ is each light’s share.

```math
S=\sum_i N_i^2,\quad N=\sqrt S,\quad p_i=N_i^2/S
```

```math
N_{missing}=\sqrt{N_{target}^2-S}
```

## Examples

f/8 and f/5.6 combine to f/9.77. Two f/8 lights give f/11.31. To reach f/9 from f/8 add f/4.12.

## Limitations

Keep position, direction, ISO, shutter and conditions identical. Do not add face, wall and floor readings or count ambient light twice.

## References

[Illuminance](https://en.wikipedia.org/wiki/Illuminance) · [Light meter](https://en.wikipedia.org/wiki/Light_meter)
