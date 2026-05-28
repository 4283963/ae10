package com.gemlab.service;

import com.gemlab.dto.RefractionRequest;
import com.gemlab.dto.RefractionResponse;
import com.gemlab.model.GemType;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class PhysicsService {

    private static final double AIR_REFRACTIVE_INDEX = 1.0;
    private static final double EPSILON = 1e-12;
    private static final double GEM_HALF_HEIGHT = 0.6;
    private static final double GEM_HALF_WIDTH = 1.2;

    private final Random random = new Random(42);

    private double safeAsin(double value) {
        double clamped = Math.max(-1.0 + EPSILON, Math.min(1.0 - EPSILON, value));
        return Math.asin(clamped);
    }

    public RefractionResponse calculateRefraction(RefractionRequest request) {
        GemType gemType = GemType.valueOf(request.getGemType().toUpperCase());
        double incidentAngleDeg = request.getIncidentAngleDeg();
        double wavelengthNm = request.getWavelengthNm();
        boolean useDispersion = request.isUseDispersion();
        List<RefractionRequest.Inclusion> inclusions = request.getInclusions();

        double n1 = AIR_REFRACTIVE_INDEX;
        double n2 = gemType.getRefractiveIndexMean();

        if (useDispersion) {
            n2 = gemType.getRefractiveIndex(wavelengthNm);
        }

        double incidentAngleRad = Math.toRadians(incidentAngleDeg);

        double sinRefracted = (n1 * Math.sin(incidentAngleRad)) / n2;
        double refractedAngleRad;
        boolean isTIR = false;

        if (Math.abs(sinRefracted) > 1.0 - EPSILON) {
            isTIR = true;
            refractedAngleRad = Math.PI / 2;
        } else {
            refractedAngleRad = safeAsin(sinRefracted);
        }

        double refractedAngleDeg = Math.toDegrees(refractedAngleRad);
        double exitAngleDeg = incidentAngleDeg;

        double criticalAngleDeg;
        if (n2 > n1) {
            criticalAngleDeg = Math.toDegrees(safeAsin(n1 / n2));
        } else {
            criticalAngleDeg = 90.0;
        }

        List<RefractionResponse.SpectrumData> spectrum = calculateSpectrum(
                gemType, useDispersion, wavelengthNm, incidentAngleDeg);

        RayGeometry refractedRay = calculateRefractedRayGeometry(incidentAngleDeg, refractedAngleDeg);

        List<RefractionResponse.ScatteredRay> scatteredRays = new ArrayList<>();
        if (inclusions != null && !inclusions.isEmpty()) {
            scatteredRays = calculateInclusionScattering(refractedRay, inclusions, gemType);
        }

        List<RefractionResponse.RayPath> rayPath = buildRayPath(refractedRay, exitAngleDeg, isTIR);

        return RefractionResponse.builder()
                .gemName(gemType.getChineseName())
                .gemNameEn(gemType.getEnglishName())
                .refractiveIndex(n2)
                .incidentAngleDeg(incidentAngleDeg)
                .refractedAngleDeg(refractedAngleDeg)
                .exitAngleDeg(exitAngleDeg)
                .criticalAngleDeg(criticalAngleDeg)
                .totalInternalReflection(isTIR)
                .wavelengthNm(wavelengthNm)
                .spectrum(spectrum)
                .rayPath(rayPath)
                .crystalSystem(gemType.getCrystalSystem())
                .dispersion(gemType.getDispersion())
                .scatteredRays(scatteredRays)
                .build();
    }

    private RayGeometry calculateRefractedRayGeometry(double incidentAngleDeg, double refractedAngleDeg) {
        double entryY = GEM_HALF_HEIGHT;
        double exitY = -GEM_HALF_HEIGHT;

        double incidentRad = Math.toRadians(incidentAngleDeg);
        double startX = -2.5;
        double startY = entryY + 2.0;
        double dyToEntry = startY - entryY;
        double entryX = startX + Math.tan(incidentRad) * dyToEntry;

        double refractedRad = Math.toRadians(refractedAngleDeg);
        double dyInside = entryY - exitY;
        double exitX = entryX + Math.tan(refractedRad) * dyInside;

        double exitRad = Math.toRadians(incidentAngleDeg);
        double finalEndY = exitY - 2.0;
        double dyExit = exitY - finalEndY;
        double finalEndX = exitX + Math.tan(exitRad) * dyExit;

        RayGeometry geo = new RayGeometry();
        geo.incidentStart = new double[]{startX, startY, 0};
        geo.entryPoint = new double[]{entryX, entryY, 0};
        geo.exitPoint = new double[]{exitX, exitY, 0};
        geo.exitEnd = new double[]{finalEndX, finalEndY, 0};
        geo.refractedDirection = Math.tan(refractedRad);
        geo.refractedAngleRad = refractedRad;

        return geo;
    }

    private List<RefractionResponse.RayPath> buildRayPath(RayGeometry geo, double exitAngleDeg, boolean isTIR) {
        List<RefractionResponse.RayPath> paths = new ArrayList<>();

        paths.add(RefractionResponse.RayPath.builder()
                .startPoint(geo.incidentStart)
                .endPoint(geo.entryPoint)
                .segmentType("入射光")
                .build());

        paths.add(RefractionResponse.RayPath.builder()
                .startPoint(geo.entryPoint)
                .endPoint(geo.exitPoint)
                .segmentType("折射光")
                .build());

        paths.add(RefractionResponse.RayPath.builder()
                .startPoint(geo.exitPoint)
                .endPoint(geo.exitEnd)
                .segmentType("出射光")
                .build());

        return paths;
    }

    private List<RefractionResponse.ScatteredRay> calculateInclusionScattering(
            RayGeometry refractedRay,
            List<RefractionRequest.Inclusion> inclusions,
            GemType gemType) {

        List<RefractionResponse.ScatteredRay> allScatteredRays = new ArrayList<>();

        double entryX = refractedRay.entryPoint[0];
        double entryY = refractedRay.entryPoint[1];
        double exitX = refractedRay.exitPoint[0];
        double exitY = refractedRay.exitPoint[1];

        double dirX = exitX - entryX;
        double dirY = exitY - entryY;
        double rayLength = Math.sqrt(dirX * dirX + dirY * dirY);
        double unitDirX = dirX / rayLength;
        double unitDirY = dirY / rayLength;

        for (RefractionRequest.Inclusion inclusion : inclusions) {
            if (inclusion.getX() < -GEM_HALF_WIDTH || inclusion.getX() > GEM_HALF_WIDTH
                    || inclusion.getY() < -GEM_HALF_HEIGHT || inclusion.getY() > GEM_HALF_HEIGHT) {
                continue;
            }

            double hitT = raySphereIntersection(
                    entryX, entryY,
                    unitDirX, unitDirY,
                    inclusion.getX(), inclusion.getY(),
                    inclusion.getRadius()
            );

            if (hitT > 0 && hitT < rayLength) {
                double hitX = entryX + unitDirX * hitT;
                double hitY = entryY + unitDirY * hitT;

                List<RefractionResponse.ScatteredRay> scatter = generateScatteredRays(
                        inclusion, hitX, hitY, unitDirX, unitDirY, gemType);
                allScatteredRays.addAll(scatter);
            }
        }

        return allScatteredRays;
    }

    private double raySphereIntersection(
            double rayOriginX, double rayOriginY,
            double rayDirX, double rayDirY,
            double sphereCenterX, double sphereCenterY,
            double sphereRadius) {

        double ocX = rayOriginX - sphereCenterX;
        double ocY = rayOriginY - sphereCenterY;

        double a = rayDirX * rayDirX + rayDirY * rayDirY;
        double b = 2 * (ocX * rayDirX + ocY * rayDirY);
        double c = (ocX * ocX + ocY * ocY) - sphereRadius * sphereRadius;

        double discriminant = b * b - 4 * a * c;

        if (discriminant < 0) {
            return -1;
        }

        double sqrtD = Math.sqrt(discriminant);
        double t1 = (-b - sqrtD) / (2 * a);
        double t2 = (-b + sqrtD) / (2 * a);

        if (t1 > EPSILON) {
            return t1;
        }
        if (t2 > EPSILON) {
            return t2;
        }
        return -1;
    }

    private List<RefractionResponse.ScatteredRay> generateScatteredRays(
            RefractionRequest.Inclusion inclusion,
            double hitX, double hitY,
            double incidentDirX, double incidentDirY,
            GemType gemType) {

        List<RefractionResponse.ScatteredRay> rays = new ArrayList<>();

        int numRays = 3;
        double[] baseAngles = new double[numRays];

        if ("bubble".equals(inclusion.getType())) {
            baseAngles[0] = Math.PI / 6;
            baseAngles[1] = -Math.PI / 6;
            baseAngles[2] = Math.PI / 2;
        } else {
            baseAngles[0] = Math.PI / 4 + random.nextDouble() * 0.2 - 0.1;
            baseAngles[1] = -Math.PI / 4 + random.nextDouble() * 0.2 - 0.1;
            baseAngles[2] = random.nextDouble() * Math.PI - Math.PI / 2;
        }

        double incidentAngle = Math.atan2(incidentDirY, incidentDirX);

        for (int i = 0; i < numRays; i++) {
            double scatterAngle = incidentAngle + baseAngles[i] + random.nextGaussian() * 0.1;

            double[] dir = rotateVector(incidentDirX, incidentDirY, baseAngles[i] + random.nextGaussian() * 0.1);
            double len = 0.8 + random.nextDouble() * 0.4;
            double endX = hitX + dir[0] * len;
            double endY = hitY + dir[1] * len;

            if (endY < -GEM_HALF_HEIGHT) {
                double t = (-GEM_HALF_HEIGHT - hitY) / (endY - hitY);
                if (t > 0 && t < 1) {
                    double exitHitX = hitX + (endX - hitX) * t;
                    double exitAngle = Math.atan2(endY - hitY, endX - hitX);
                    double exitRad = Math.atan(gemType.getRefractiveIndexMean() * Math.sin(exitAngle));

                    double finalEndX = exitHitX + Math.cos(exitRad) * 1.5;
                    double finalEndY = -GEM_HALF_HEIGHT - Math.abs(Math.sin(exitRad)) * 1.5;

                    List<RefractionResponse.RayPath> segments = new ArrayList<>();
                    segments.add(RefractionResponse.RayPath.builder()
                            .startPoint(new double[]{hitX, hitY, 0})
                            .endPoint(new double[]{exitHitX, -GEM_HALF_HEIGHT, 0})
                            .segmentType("散射光_" + (i + 1))
                            .build());
                    segments.add(RefractionResponse.RayPath.builder()
                            .startPoint(new double[]{exitHitX, -GEM_HALF_HEIGHT, 0})
                            .endPoint(new double[]{finalEndX, finalEndY, 0})
                            .segmentType("散射出射_" + (i + 1))
                            .build());

                    rays.add(RefractionResponse.ScatteredRay.builder()
                            .parentInclusionId(inclusion.getId())
                            .hitPoint(new double[]{hitX, hitY, 0})
                            .raySegments(segments)
                            .intensity(0.3 - i * 0.08)
                            .build());
                }
            } else {
                List<RefractionResponse.RayPath> segments = new ArrayList<>();
                segments.add(RefractionResponse.RayPath.builder()
                        .startPoint(new double[]{hitX, hitY, 0})
                        .endPoint(new double[]{endX, endY, 0})
                        .segmentType("散射光_" + (i + 1))
                        .build());

                rays.add(RefractionResponse.ScatteredRay.builder()
                        .parentInclusionId(inclusion.getId())
                        .hitPoint(new double[]{hitX, hitY, 0})
                        .raySegments(segments)
                        .intensity(0.3 - i * 0.08)
                        .build());
            }
        }

        return rays;
    }

    private double[] rotateVector(double x, double y, double angle) {
        double cos = Math.cos(angle);
        double sin = Math.sin(angle);
        return new double[]{
                x * cos - y * sin,
                x * sin + y * cos
        };
    }

    private List<RefractionResponse.SpectrumData> calculateSpectrum(
            GemType gemType, boolean useDispersion, double baseWavelength, double incidentAngleDeg) {

        List<RefractionResponse.SpectrumData> spectrum = new ArrayList<>();

        if (!useDispersion) {
            spectrum.add(RefractionResponse.SpectrumData.builder()
                    .wavelengthNm(baseWavelength)
                    .refractiveIndex(gemType.getRefractiveIndexMean())
                    .refractedAngleDeg(calculateRefractedAngle(gemType.getRefractiveIndexMean(), incidentAngleDeg))
                    .color(wavelengthToColor(baseWavelength))
                    .build());
            return spectrum;
        }

        double[] wavelengths = {380, 440, 490, 510, 550, 589, 630, 700, 780};

        for (double wl : wavelengths) {
            double n = gemType.getRefractiveIndex(wl);
            spectrum.add(RefractionResponse.SpectrumData.builder()
                    .wavelengthNm(wl)
                    .refractiveIndex(n)
                    .refractedAngleDeg(calculateRefractedAngle(n, incidentAngleDeg))
                    .color(wavelengthToColor(wl))
                    .build());
        }

        return spectrum;
    }

    private double calculateRefractedAngle(double refractiveIndex, double incidentAngleDeg) {
        double incidentAngleRad = Math.toRadians(incidentAngleDeg);
        double sinRefracted = Math.sin(incidentAngleRad) / refractiveIndex;
        if (Math.abs(sinRefracted) > 1.0 - EPSILON) {
            return 90.0;
        }
        return Math.toDegrees(safeAsin(sinRefracted));
    }

    private String wavelengthToColor(double wavelength) {
        int r, g, b;

        if (wavelength >= 380 && wavelength < 440) {
            r = -(int) ((wavelength - 440) / (440 - 380) * 255);
            g = 0;
            b = 255;
        } else if (wavelength >= 440 && wavelength < 490) {
            r = 0;
            g = (int) ((wavelength - 440) / (490 - 440) * 255);
            b = 255;
        } else if (wavelength >= 490 && wavelength < 510) {
            r = 0;
            g = 255;
            b = (int) (-(wavelength - 510) / (510 - 490) * 255);
        } else if (wavelength >= 510 && wavelength < 580) {
            r = (int) ((wavelength - 510) / (580 - 510) * 255);
            g = 255;
            b = 0;
        } else if (wavelength >= 580 && wavelength < 645) {
            r = 255;
            g = (int) (-(wavelength - 645) / (645 - 580) * 255);
            b = 0;
        } else if (wavelength >= 645 && wavelength <= 780) {
            r = 255;
            g = 0;
            b = 0;
        } else {
            r = g = b = 0;
        }

        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));

        return String.format("#%02X%02X%02X", r, g, b);
    }

    private static class RayGeometry {
        double[] incidentStart;
        double[] entryPoint;
        double[] exitPoint;
        double[] exitEnd;
        double refractedDirection;
        double refractedAngleRad;
    }
}
