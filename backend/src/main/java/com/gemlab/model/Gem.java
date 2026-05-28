package com.gemlab.model;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Gem {
    private GemType type;
    private String name;
    private double refractiveIndex;
    private double dispersion;
    private int colorHex;

    public static Gem fromType(GemType type) {
        return new Gem(
            type,
            type.getChineseName(),
            type.getRefractiveIndexMean(),
            type.getDispersion(),
            type.getColorHex()
        );
    }
}
