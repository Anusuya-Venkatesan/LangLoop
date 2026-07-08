package com.example.demo.service;

import com.example.demo.dto.SessionResultDto;
import com.example.demo.entity.StudySession;
import com.example.demo.repository.StudySessionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StudySessionServiceImpl implements StudySessionService {

    @Autowired
    private StudySessionRepository studySessionRepository;


    @Override
    public StudySession startSession(Long userId) {

        StudySession session = new StudySession();

        session.setSessionDate(LocalDateTime.now());
        session.setCardsReviewed(0);
        session.setCorrectAnswers(0);

        return studySessionRepository.save(session);
    }


    @Override
    public SessionResultDto finishSession(Long sessionId) {

        StudySession session = studySessionRepository.findById(sessionId)
                .orElseThrow(() -> 
                    new RuntimeException("Study session not found")
                );

        SessionResultDto result = new SessionResultDto();

        result.setSessionId(session.getId());
        result.setCardsReviewed(session.getCardsReviewed());
        result.setCorrectAnswers(session.getCorrectAnswers());

        return result;
    }


    @Override
    public List<StudySession> getAllSessions() {

        return studySessionRepository.findAll();
    }
}