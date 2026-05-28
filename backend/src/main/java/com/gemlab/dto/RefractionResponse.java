package com.gemlab.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Builder;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class RefractionResponse {

    @JsonProperty("gemName")
    private String gemName;

    @JsonProperty("gemNameEn")
    private String gemNameEn;

    @JsonProperty("refractiveIndex")
    private double refractiveIndex;

    @JsonProperty("incidentAngleDeg")
    private double incidentAngleDeg;

    @JsonProperty("refractedAngleDeg")
    private double refractedAngleDeg;

    @JsonProperty("exitAngleDeg")
    private double exitAngleDeg;

    @JsonProperty("criticalAngleDeg")
    private double criticalAngleDeg;

    @JsonProperty("totalInternalReflection")
    private boolean totalInternalReflection;

    @JsonProperty("wavelengthNm")
    private double wavelengthNm;

    @JsonProperty("spectrum")
    private List<SpectrumData> spectrum;

    @JsonProperty("rayPath")
    private List<RayPath> rayPath;

    @JsonProperty("crystalSystem")
    private String crystalSystem;

    @JsonProperty("dispersion")
    private double dispersion;

    @JsonProperty("scatteredRays")
    private List<ScatteredRay> scatteredRays;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class SpectrumData {

        @JsonProperty("wavelengthNm")
        private double wavelengthNm;

        @JsonProperty("refractiveIndex")
        private double refractiveIndex;

        @JsonProperty("refractedAngleDeg")
        private double refractedAngleDeg;

        @JsonProperty("color")
        private String color;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class RayPath {

        @JsonProperty("startPoint")
        private double[] startPoint;

        @JsonProperty("endPoint")
        private double[] endPoint;

        @JsonProperty("segmentType")
        private String segmentType;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @Builder
    public static class ScatteredRay {

        @JsonProperty("parentInclusionId")
        private String parentInclusionId;

        @JsonProperty("hitPoint")
        private double[] hitPoint;

        @JsonProperty("raySegments")
        private List<RayPath> raySegments;

        @JsonProperty("intensity")
        private double intensity;
    }
}
