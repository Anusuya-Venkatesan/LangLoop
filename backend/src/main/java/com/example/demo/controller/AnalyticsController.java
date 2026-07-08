package com.example.demo.controller;

import com.example.demo.dto.ProgressResponseDto;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    @GetMapping("/progress")
    @PreAuthorize("hasAnyAuthority('ADMIN','LINGUIST')")
    public ResponseEntity<ProgressResponseDto> getProgress() {

        ProgressResponseDto dto = new ProgressResponseDto(
                0,
                0,
                0,
                0
        );

        return ResponseEntity.ok(dto);
    }
}