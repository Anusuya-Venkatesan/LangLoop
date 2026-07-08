package com.example.demo.service;

import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.StudySession;

import java.util.List;

public interface StudySessionService {

    StudySession startSession(Long userId);

    SessionResultDto finishSession(Long sessionId);

    List<StudySession> getAllSessions();

}