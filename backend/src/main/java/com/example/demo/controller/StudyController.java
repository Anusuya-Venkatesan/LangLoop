package com.example.demo.controller;

import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.StudySession;
import com.example.demo.service.StudySessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/study")
@CrossOrigin("*")
public class StudyController {

    @Autowired
    private StudySessionService studySessionService;

    @PostMapping("/start/{userId}")
    public ResponseEntity<StudySession> startSession(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                studySessionService.startSession(userId));
    }

    @PostMapping("/finish/{sessionId}")
    public ResponseEntity<SessionResultDto> finishSession(
            @PathVariable Long sessionId) {

        return ResponseEntity.ok(
                studySessionService.finishSession(sessionId));
    }

    @GetMapping
    public ResponseEntity<List<StudySession>> getAllSessions() {

        return ResponseEntity.ok(
                studySessionService.getAllSessions());
    }
}