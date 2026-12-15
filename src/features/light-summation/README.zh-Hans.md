## 概览

光量可以叠加，光圈数值不能直接相加。

## 用法

逐灯测光，命名并勾选参与计算的灯。反求单灯时只勾选已知灯，输入目标总读数。

## 输入与输出

输入精确 F 值，得到合计读数与贡献占比，或需要补充的单灯读数。达到目标时无需补光，超过目标时需先降低已知光量。

## 公式

```math
S=\sum_i N_i^2,\quad N=\sqrt S,\quad p_i=N_i^2/S
```

```math
N_{missing}=\sqrt{N_{target}^2-S}
```

## 示例

f/8 与 f/5.6 合计约 f/9.77。两盏 f/8 合计约 f/11.31。从 f/8 补至 f/9 需约 f/4.12。

## 限制

保持位置、方向、ISO、快门和测光条件一致。不能把脸部、背景墙和地面的读数相加，也不要重复计入环境光。

## 参考

[照度](https://en.wikipedia.org/wiki/Illuminance) · [测光表](https://en.wikipedia.org/wiki/Light_meter)
