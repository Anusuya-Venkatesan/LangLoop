package com.example.demo.controller;

import com.example.demo.dto.ProgressResponseDto;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin("*")
public class AnalyticsController {

    @GetMapping("/progress")
    public ResponseEntity<ProgressResponseDto> getProgress() {

        ProgressResponseDto dto =
                new ProgressResponseDto(0, 0, 0, 0);

        return ResponseEntity.ok(dto);
    }
}