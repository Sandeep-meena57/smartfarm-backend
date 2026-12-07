package com.smartfarm.smartfarm.controller;

import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts;
import com.smartfarm.smartfarm.reference.MadhyaPradeshDistricts.DistrictInfo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/meta")
@Tag(name = "Metadata", description = "Reference metadata endpoints")
public class MetaController {

    @GetMapping("/districts")
    @Operation(summary = "List Madhya Pradesh districts with approximate centre coordinates")
    public ResponseEntity<List<DistrictInfo>> getDistricts() {
        return ResponseEntity.ok(MadhyaPradeshDistricts.getAll());
    }
}
