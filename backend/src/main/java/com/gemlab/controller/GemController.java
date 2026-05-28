package com.gemlab.controller;

import com.gemlab.dto.RefractionRequest;
import com.gemlab.dto.RefractionResponse;
import com.gemlab.model.GemType;
import com.gemlab.service.PhysicsService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/gems")
@CrossOrigin(origins = "*")
public class GemController {

    @Autowired
    private PhysicsService physicsService;

    @GetMapping("/types")
    public ResponseEntity<List<Map<String, Object>>> getGemTypes() {
        List<Map<String, Object>> gems = java.util.Arrays.stream(GemType.values())
                .map(type -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", type.name());
                    map.put("chineseName", type.getChineseName());
                    map.put("englishName", type.getEnglishName());
                    map.put("crystalSystem", type.getCrystalSystem());
                    map.put("refractiveIndexMin", type.getRefractiveIndexMin());
                    map.put("refractiveIndexMax", type.getRefractiveIndexMax());
                    map.put("dispersion", type.getDispersion());
                    map.put("specificGravity", type.getSpecificGravity());
                    map.put("colorHex", String.format("#%06X", type.getColorHex()));
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(gems);
    }

    @PostMapping("/calculate")
    public ResponseEntity<RefractionResponse> calculateRefraction(
            @Valid @RequestBody RefractionRequest request) {
        try {
            RefractionResponse response = physicsService.calculateRefraction(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/types/{type}")
    public ResponseEntity<Map<String, Object>> getGemDetail(@PathVariable String type) {
        try {
            GemType gemType = GemType.valueOf(type.toUpperCase());
            Map<String, Object> map = new HashMap<>();
            map.put("id", gemType.name());
            map.put("chineseName", gemType.getChineseName());
            map.put("englishName", gemType.getEnglishName());
            map.put("crystalSystem", gemType.getCrystalSystem());
            map.put("refractiveIndexMin", gemType.getRefractiveIndexMin());
            map.put("refractiveIndexMax", gemType.getRefractiveIndexMax());
            map.put("refractiveIndexMean", gemType.getRefractiveIndexMean());
            map.put("dispersion", gemType.getDispersion());
            map.put("specificGravity", gemType.getSpecificGravity());
            map.put("colorHex", String.format("#%06X", gemType.getColorHex()));
            return ResponseEntity.ok(map);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/physics/constants")
    public ResponseEntity<Map<String, Object>> getPhysicsConstants() {
        Map<String, Object> constants = new HashMap<>();
        constants.put("airRefractiveIndex", 1.0);
        constants.put("speedOfLight", 299792458.0);
        constants.put("visibleLightMinWavelength", 380.0);
        constants.put("visibleLightMaxWavelength", 780.0);
        return ResponseEntity.ok(constants);
    }
}
