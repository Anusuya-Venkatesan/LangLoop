package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.DuplicateEnrollmentException;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.LearnerLanguageRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class LanguageServiceImpl implements LanguageService {

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private LearnerLanguageRepository learnerLanguageRepository;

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
    @Transactional
    public LanguageTrack enrollLearner(Long trackId, String username) {
        LanguageTrack track = languageTrackRepository.findById(trackId)
                .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        // 1. Check if learner is already enrolled in this language track
        boolean alreadyEnrolledInRepo = learnerLanguageRepository.existsByLearnerAndLanguageTrack(user, track);
        if (!alreadyEnrolledInRepo) {
            List<LearnerLanguage> existingEnrollments = learnerLanguageRepository.findByLearner(user);
            alreadyEnrolledInRepo = existingEnrollments.stream()
                    .anyMatch(ll -> ll.getLanguageTrack() != null &&
                            ((ll.getLanguageTrack().getId() != null && ll.getLanguageTrack().getId().equals(track.getId())) ||
                             (ll.getLanguageTrack().getLanguageName() != null && ll.getLanguageTrack().getLanguageName().equalsIgnoreCase(track.getLanguageName()))));
        }

        if (alreadyEnrolledInRepo) {
            throw new DuplicateEnrollmentException("You're already learning " + track.getLanguageName());
        }

        // 2. Create and persist dedicated LearnerLanguage record
        LearnerLanguage enrollment = new LearnerLanguage(user, track);
        learnerLanguageRepository.save(enrollment);

        user.getLearnerLanguages().add(enrollment);

        // Keep legacy in-memory set synced
        user.getEnrolledLanguages().add(track);

        // If user has no current learning language set, default to this newly enrolled track
        if (user.getLearningLanguage() == null || user.getLearningLanguage().trim().isEmpty()) {
            user.setLearningLanguage(track.getLanguageName());
        }

        systemUserRepository.save(user);

        return track;
    }

    @Override
    @Transactional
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
    @Transactional
    public List<LanguageTrack> getEnrolledLanguages(String username) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        List<LearnerLanguage> enrollments = learnerLanguageRepository.findByLearner(user);
        Set<LanguageTrack> tracks = new LinkedHashSet<>();

        for (LearnerLanguage ll : enrollments) {
            if (ll.getLanguageTrack() != null) {
                tracks.add(ll.getLanguageTrack());
            }
        }

        // Check legacy enrolledLanguages and profile learningLanguage for existing users migration
        if (tracks.isEmpty() && user.getLearningLanguage() != null && !user.getLearningLanguage().trim().isEmpty()) {
            String profileLang = user.getLearningLanguage().trim();
            List<LanguageTrack> matched = languageTrackRepository.findByLanguageName(profileLang);
            if (!matched.isEmpty()) {
                LanguageTrack trackToEnroll = matched.get(0);
                LearnerLanguage ll = new LearnerLanguage(user, trackToEnroll);
                learnerLanguageRepository.save(ll);
                tracks.add(trackToEnroll);
            }
        }

        return new ArrayList<>(tracks);
    }

    @Override
    public List<LearnerLanguage> getLearnerLanguages(String username) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        return learnerLanguageRepository.findByLearner(user);
    }

    @Override
    @Transactional
    public void unenrollLearner(Long trackId, String username) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        LanguageTrack track = languageTrackRepository.findById(trackId)
                .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

        learnerLanguageRepository.deleteByLearnerAndLanguageTrack(user, track);

        user.getLearnerLanguages().removeIf(ll -> ll.getLanguageTrack() != null && ll.getLanguageTrack().getId().equals(trackId));
        user.getEnrolledLanguages().removeIf(t -> t.getId() != null && t.getId().equals(trackId));

        // If the current active language was this track, switch to another enrolled language if available
        if (track.getLanguageName() != null && track.getLanguageName().equalsIgnoreCase(user.getLearningLanguage())) {
            List<LearnerLanguage> remaining = learnerLanguageRepository.findByLearner(user);
            if (!remaining.isEmpty() && remaining.get(0).getLanguageTrack() != null) {
                user.setLearningLanguage(remaining.get(0).getLanguageTrack().getLanguageName());
            } else {
                user.setLearningLanguage(null);
            }
        }

        systemUserRepository.save(user);
    }

    @Override
    public String getCurrentLearningLanguage(String username) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        return user.getLearningLanguage();
    }

    @Override
    @Transactional
    public void setCurrentLearningLanguage(String username, String languageName) {
        SystemUser user = systemUserRepository.findByUsername(username)
                .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        if (languageName != null && !languageName.trim().isEmpty()) {
            user.setLearningLanguage(languageName.trim());
            systemUserRepository.save(user);
        }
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