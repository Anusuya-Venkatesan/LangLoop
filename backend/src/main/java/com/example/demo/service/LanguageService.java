// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.LearnerLanguage;
// import java.util.List;

// public interface LanguageService {

//     List<LanguageTrack> getAllLanguages();

//     LanguageTrack addLanguage(LanguageTrack languageTrack);

//     LanguageTrack assignLinguist(Long trackId, Long linguistId);

//     LanguageTrack enrollLearner(Long trackId, String username);

//     LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username);

//     List<LanguageTrack> getEnrolledLanguages(String username);

//     List<LearnerLanguage> getLearnerLanguages(String username);

//     void unenrollLearner(Long trackId, String username);

//     String getCurrentLearningLanguage(String username);

//     void setCurrentLearningLanguage(String username, String languageName);
// }


// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.LearnerLanguage;

// import java.util.List;

// public interface LanguageService {

//     List<LanguageTrack> getAllLanguages();

//     LanguageTrack addLanguage(LanguageTrack languageTrack);

//     LanguageTrack assignLinguist(Long trackId, Long linguistId);

//     LanguageTrack enrollLearner(Long trackId, String username);

//     LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username);

//     List<LanguageTrack> getEnrolledLanguages(String username);

//     List<LearnerLanguage> getLearnerLanguages(String username);

//     void unenrollLearner(Long trackId, String username);

//     String getCurrentLearningLanguage(String username);

//     void setCurrentLearningLanguage(String username, String languageName);

//     // ADMIN: delete complete language track and its dependent data
//     void deleteLanguage(Long trackId);
// }



package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;

import java.util.List;

public interface LanguageService {

    List<LanguageTrack> getAllLanguages();

    LanguageTrack addLanguage(LanguageTrack languageTrack);

    LanguageTrack assignLinguist(Long trackId, Long linguistId);

    LanguageTrack enrollLearner(Long trackId, String username);

    LanguageTrack enrollLearnerByLanguageName(
            String languageName,
            String level,
            String username
    );

    List<LanguageTrack> getEnrolledLanguages(String username);

    List<LearnerLanguage> getLearnerLanguages(String username);

    void unenrollLearner(Long trackId, String username);

    String getCurrentLearningLanguage(String username);

    void setCurrentLearningLanguage(
            String username,
            String languageName
    );

    // Admin: completely delete a language track
    void deleteLanguage(Long trackId);
}