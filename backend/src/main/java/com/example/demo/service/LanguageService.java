package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import java.util.List;

public interface LanguageService {

    List<LanguageTrack> getAllLanguages();

    LanguageTrack addLanguage(LanguageTrack languageTrack);

    LanguageTrack assignLinguist(Long trackId, Long linguistId);

    LanguageTrack enrollLearner(Long trackId, String username);

    LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username);

    List<LanguageTrack> getEnrolledLanguages(String username);
}