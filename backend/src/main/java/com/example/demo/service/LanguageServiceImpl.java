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

    @Override
    public LanguageTrack enrollLearner(Long trackId, String username) {
        LanguageTrack track = languageTrackRepository.findById(trackId)
                .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        // Duplicate prevention: check if learner is already enrolled in this language track
        boolean alreadyEnrolled = user.getEnrolledLanguages().stream()
                .anyMatch(t -> (t.getId() != null && t.getId().equals(track.getId())) ||
                               (t.getLanguageName() != null && t.getLanguageName().equalsIgnoreCase(track.getLanguageName())));

        if (!alreadyEnrolled) {
            user.getEnrolledLanguages().add(track);
            if (user.getLearningLanguage() == null || user.getLearningLanguage().trim().isEmpty()) {
                user.setLearningLanguage(track.getLanguageName());
            }
            systemUserRepository.save(user);
        }

        return track;
    }

    @Override
    public LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username) {
        if (languageName == null || languageName.trim().isEmpty()) {
            throw new RuntimeException("Language name is required for enrollment");
        }
        String cleanName = languageName.trim();

        List<LanguageTrack> matches = languageTrackRepository.findByLanguageName(cleanName);
        LanguageTrack track = null;
        if (level != null && !level.trim().isEmpty()) {
            track = matches.stream()
                    .filter(t -> level.equalsIgnoreCase(t.getProficiencyLevel()))
                    .findFirst()
                    .orElse(null);
        }
        if (track == null && !matches.isEmpty()) {
            track = matches.get(0);
        }
        if (track == null) {
            track = new LanguageTrack();
            track.setLanguageName(cleanName);
            track.setProficiencyLevel(level != null && !level.trim().isEmpty() ? level.toUpperCase() : "BEGINNER");
            track.setIsoCode(determineIsoCode(cleanName));
            track.setDescription("Learn " + cleanName + " vocabulary and language essentials.");
            track = languageTrackRepository.save(track);
        }

        return enrollLearner(track.getId(), username);
    }

    @Override
    public List<LanguageTrack> getEnrolledLanguages(String username) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        // If enrolledLanguages is empty but user has a learningLanguage set in profile, auto-link it
        if (user.getEnrolledLanguages().isEmpty() && user.getLearningLanguage() != null && !user.getLearningLanguage().trim().isEmpty()) {
            String profileLang = user.getLearningLanguage().trim();
            List<LanguageTrack> tracks = languageTrackRepository.findByLanguageName(profileLang);
            if (!tracks.isEmpty()) {
                user.getEnrolledLanguages().add(tracks.get(0));
                systemUserRepository.save(user);
            }
        }

        return new java.util.ArrayList<>(user.getEnrolledLanguages());
    }

    private String determineIsoCode(String languageName) {
        String n = languageName.toLowerCase();
        if (n.contains("english")) return "en";
        if (n.contains("tamil")) return "ta";
        if (n.contains("hindi")) return "hi";
        if (n.contains("malayalam")) return "ml";
        if (n.contains("spanish") || n.contains("español")) return "es";
        if (n.contains("french") || n.contains("français")) return "fr";
        if (n.contains("german") || n.contains("deutsch")) return "de";
        if (n.contains("japanese")) return "ja";
        if (n.contains("korean")) return "ko";
        if (n.contains("chinese")) return "zh";
        if (n.contains("arabic")) return "ar";
        return "en";
    }
}