package com.example.demo.service;

import com.example.demo.entity.StudySession;
import com.example.demo.repository.StudySessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudySessionServiceImpl implements StudySessionService {

    @Autowired
    private StudySessionRepository studySessionRepository;

    @Override
    public List<StudySession> getAllSessions() {
        return studySessionRepository.findAll();
    }
}