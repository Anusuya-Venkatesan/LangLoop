package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LanguageServiceImpl implements LanguageService {

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Override
    public List<LanguageTrack> getAllLanguages() {
        return languageTrackRepository.findAll();
    }

    @Override
    public LanguageTrack addLanguage(LanguageTrack languageTrack) {
        return languageTrackRepository.save(languageTrack);
    }

    @Override
    public LanguageTrack assignLinguist(Long trackId, Long linguistId) {
        LanguageTrack track = languageTrackRepository.findById(trackId)
                .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));
        SystemUser linguist = systemUserRepository.findById(linguistId)
                .orElseThrow(() -> new RuntimeException("Linguist not found with id: " + linguistId));
        track.setUser(linguist);
        return languageTrackRepository.save(track);
    }
}