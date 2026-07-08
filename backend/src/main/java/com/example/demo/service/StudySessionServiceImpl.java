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

        int cardsReviewed = session.getCardsReviewed() == null 
                ? 0 
                : session.getCardsReviewed();

        int correctAnswers = session.getCorrectAnswers() == null 
                ? 0 
                : session.getCorrectAnswers();


        double accuracy = 0;

        if (cardsReviewed > 0) {
            accuracy = ((double) correctAnswers / cardsReviewed) * 100;
        }


        return new SessionResultDto(
                cardsReviewed,
                correctAnswers,
                accuracy
        );
    }


    @Override
    public List<StudySession> getAllSessions() {

        return studySessionRepository.findAll();
    }
}