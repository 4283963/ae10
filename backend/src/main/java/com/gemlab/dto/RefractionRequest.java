package com.gemlab.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class RefractionRequest {

    @NotNull(message = "宝石类型不能为空")
    @JsonProperty("gemType")
    private String gemType;

    @DecimalMin(value = "0.0", message = "入射角不能小于0度")
    @DecimalMax(value = "89.0", message = "入射角不能大于89度")
    @JsonProperty("incidentAngleDeg")
    private double incidentAngleDeg;

    @DecimalMin(value = "380.0", message = "波长不能小于380nm")
    @DecimalMax(value = "780.0", message = "波长不能大于780nm")
    @JsonProperty("wavelengthNm")
    private double wavelengthNm = 589.3;

    @JsonProperty("useDispersion")
    private boolean useDispersion = false;

    @DecimalMin(value = "0.0", message = "宝石顶面角度不能小于0度")
    @DecimalMax(value = "90.0", message = "宝石顶面角度不能大于90度")
    @JsonProperty("facetAngleDeg")
    private double facetAngleDeg = 0.0;

    @JsonProperty("inclusions")
    private List<Inclusion> inclusions;

    @Data
    public static class Inclusion {
        @JsonProperty("id")
        private String id;

        @JsonProperty("x")
        private double x;

        @JsonProperty("y")
        private double y;

        @JsonProperty("z")
        private double z;

        @JsonProperty("radius")
        private double radius;

        @JsonProperty("type")
        private String type;
    }
}
