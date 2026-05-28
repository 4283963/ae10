package com.gemlab.model;

import lombok.Getter;
import lombok.AllArgsConstructor;

@Getter
@AllArgsConstructor
public enum GemType {

    RUBY("红宝石", "Ruby", "三方晶系", 1.762, 1.770, 0.008, 2.417, 0xE0115F, 1.766),
    SAPPHIRE("蓝宝石", "Sapphire", "三方晶系", 1.762, 1.770, 0.008, 2.417, 0x0F52BA, 1.766),
    EMERALD("祖母绿", "Emerald", "六方晶系", 1.564, 1.570, 0.006, 2.690, 0x50C878, 1.567),
    DIAMOND("钻石", "Diamond", "立方晶系", 2.417, 2.417, 0.044, 3.520, 0xB9F2FF, 2.417),
    AMETHYST("紫水晶", "Amethyst", "六方晶系", 1.544, 1.553, 0.009, 2.660, 0x7C3AED, 1.549),
    CITRINE("黄水晶", "Citrine", "六方晶系", 1.544, 1.553, 0.009, 2.660, 0xFDA4AF, 1.549),
    AQUAMARINE("海蓝宝石", "Aquamarine", "六方晶系", 1.570, 1.577, 0.007, 2.720, 0x7FFFD4, 1.573),
    TOPAZ("托帕石", "Topaz", "正交晶系", 1.607, 1.630, 0.023, 3.560, 0xFFC87C, 1.619),
    GARNET("石榴石", "Garnet", "立方晶系", 1.740, 1.740, 0.024, 3.650, 0x7B1F2C, 1.740),
    PERIDOT("橄榄石", "Peridot", "正交晶系", 1.654, 1.690, 0.036, 3.340, 0x94A619, 1.672),
    TOURMALINE("碧玺", "Tourmaline", "三方晶系", 1.624, 1.644, 0.020, 3.060, 0xA855F7, 1.634),
    OPAL("欧泊", "Opal", "非晶质", 1.380, 1.600, 0.220, 2.100, 0x87CEEB, 1.490),
    QUARTZ("水晶", "Quartz", "六方晶系", 1.544, 1.553, 0.009, 2.650, 0x87CEEB, 1.549),
    ZIRCON("锆石", "Zircon", "四方晶系", 1.777, 1.987, 0.210, 4.700, 0x40E0D0, 1.925),
    GLASS("玻璃", "Glass", "非晶质", 1.500, 1.500, 0.010, 2.500, 0xE0E0E0, 1.500);

    private final String chineseName;
    private final String englishName;
    private final String crystalSystem;
    private final double refractiveIndexMin;
    private final double refractiveIndexMax;
    private final double dispersion;
    private final double specificGravity;
    private final int colorHex;
    private final double refractiveIndexMean;

    public double getRefractiveIndex(double wavelength) {
        return refractiveIndexMean + dispersion * (1.0 / (wavelength * wavelength) - 1.0 / 589.3);
    }
}
