// // package com.example.demo.service;

// // import com.example.demo.entity.LanguageTrack;
// // import com.example.demo.entity.LearnerLanguage;
// // import com.example.demo.entity.SystemUser;
// // import com.example.demo.exception.DuplicateEnrollmentException;
// // import com.example.demo.repository.LanguageTrackRepository;
// // import com.example.demo.repository.LearnerLanguageRepository;
// // import com.example.demo.repository.SystemUserRepository;
// // import org.springframework.beans.factory.annotation.Autowired;
// // import org.springframework.stereotype.Service;
// // import org.springframework.transaction.annotation.Transactional;

// // import java.util.ArrayList;
// // import java.util.LinkedHashSet;
// // import java.util.List;
// // import java.util.Set;

// // @Service
// // public class LanguageServiceImpl implements LanguageService {

// //     @Autowired
// //     private LanguageTrackRepository languageTrackRepository;

// //     @Autowired
// //     private SystemUserRepository systemUserRepository;

// //     @Autowired
// //     private LearnerLanguageRepository learnerLanguageRepository;

// //     @Override
// //     public List<LanguageTrack> getAllLanguages() {
// //         return languageTrackRepository.findAll();
// //     }

// //     @Override
// //     public LanguageTrack addLanguage(LanguageTrack languageTrack) {
// //         return languageTrackRepository.save(languageTrack);
// //     }

// //     @Override
// //     public LanguageTrack assignLinguist(Long trackId, Long linguistId) {
// //         LanguageTrack track = languageTrackRepository.findById(trackId)
// //                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));
// //         SystemUser linguist = systemUserRepository.findById(linguistId)
// //                 .orElseThrow(() -> new RuntimeException("Linguist not found with id: " + linguistId));
// //         track.setUser(linguist);
// //         return languageTrackRepository.save(track);
// //     }

// //     @Override
// //     @Transactional
// //     public LanguageTrack enrollLearner(Long trackId, String username) {
// //         LanguageTrack track = languageTrackRepository.findById(trackId)
// //                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         // 1. Check if learner is already enrolled in this language track
// //         boolean alreadyEnrolledInRepo = learnerLanguageRepository.existsByLearnerAndLanguageTrack(user, track);
// //         if (!alreadyEnrolledInRepo) {
// //             List<LearnerLanguage> existingEnrollments = learnerLanguageRepository.findByLearner(user);
// //             alreadyEnrolledInRepo = existingEnrollments.stream()
// //                     .anyMatch(ll -> ll.getLanguageTrack() != null &&
// //                             ((ll.getLanguageTrack().getId() != null && ll.getLanguageTrack().getId().equals(track.getId())) ||
// //                              (ll.getLanguageTrack().getLanguageName() != null && ll.getLanguageTrack().getLanguageName().equalsIgnoreCase(track.getLanguageName()))));
// //         }

// //         if (alreadyEnrolledInRepo) {
// //             throw new DuplicateEnrollmentException("You're already learning " + track.getLanguageName());
// //         }

// //         // 2. Create and persist dedicated LearnerLanguage record
// //         LearnerLanguage enrollment = new LearnerLanguage(user, track);
// //         learnerLanguageRepository.save(enrollment);

// //         user.getLearnerLanguages().add(enrollment);

// //         // Keep legacy in-memory set synced
// //         user.getEnrolledLanguages().add(track);

// //         // If user has no current learning language set, default to this newly enrolled track
// //         if (user.getLearningLanguage() == null || user.getLearningLanguage().trim().isEmpty()) {
// //             user.setLearningLanguage(track.getLanguageName());
// //         }

// //         systemUserRepository.save(user);

// //         return track;
// //     }

// //     @Override
// //     @Transactional
// //     public LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username) {
// //         if (languageName == null || languageName.trim().isEmpty()) {
// //             throw new RuntimeException("Language name is required for enrollment");
// //         }
// //         String cleanName = languageName.trim();

// //         List<LanguageTrack> matches = languageTrackRepository.findByLanguageName(cleanName);
// //         LanguageTrack track = null;
// //         if (level != null && !level.trim().isEmpty()) {
// //             track = matches.stream()
// //                     .filter(t -> level.equalsIgnoreCase(t.getProficiencyLevel()))
// //                     .findFirst()
// //                     .orElse(null);
// //         }
// //         if (track == null && !matches.isEmpty()) {
// //             track = matches.get(0);
// //         }
// //         if (track == null) {
// //             track = new LanguageTrack();
// //             track.setLanguageName(cleanName);
// //             track.setProficiencyLevel(level != null && !level.trim().isEmpty() ? level.toUpperCase() : "BEGINNER");
// //             track.setIsoCode(determineIsoCode(cleanName));
// //             track.setDescription("Learn " + cleanName + " vocabulary and language essentials.");
// //             track = languageTrackRepository.save(track);
// //         }

// //         return enrollLearner(track.getId(), username);
// //     }

// //     @Override
// //     @Transactional
// //     public List<LanguageTrack> getEnrolledLanguages(String username) {
// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         List<LearnerLanguage> enrollments = learnerLanguageRepository.findByLearner(user);
// //         Set<LanguageTrack> tracks = new LinkedHashSet<>();

// //         for (LearnerLanguage ll : enrollments) {
// //             if (ll.getLanguageTrack() != null) {
// //                 tracks.add(ll.getLanguageTrack());
// //             }
// //         }

// //         // Check legacy enrolledLanguages and profile learningLanguage for existing users migration
// //         if (tracks.isEmpty() && user.getLearningLanguage() != null && !user.getLearningLanguage().trim().isEmpty()) {
// //             String profileLang = user.getLearningLanguage().trim();
// //             List<LanguageTrack> matched = languageTrackRepository.findByLanguageName(profileLang);
// //             if (!matched.isEmpty()) {
// //                 LanguageTrack trackToEnroll = matched.get(0);
// //                 LearnerLanguage ll = new LearnerLanguage(user, trackToEnroll);
// //                 learnerLanguageRepository.save(ll);
// //                 tracks.add(trackToEnroll);
// //             }
// //         }

// //         return new ArrayList<>(tracks);
// //     }

// //     @Override
// //     public List<LearnerLanguage> getLearnerLanguages(String username) {
// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         return learnerLanguageRepository.findByLearner(user);
// //     }

// //     @Override
// //     @Transactional
// //     public void unenrollLearner(Long trackId, String username) {
// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         LanguageTrack track = languageTrackRepository.findById(trackId)
// //                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

// //         learnerLanguageRepository.deleteByLearnerAndLanguageTrack(user, track);

// //         user.getLearnerLanguages().removeIf(ll -> ll.getLanguageTrack() != null && ll.getLanguageTrack().getId().equals(trackId));
// //         user.getEnrolledLanguages().removeIf(t -> t.getId() != null && t.getId().equals(trackId));

// //         // If the current active language was this track, switch to another enrolled language if available
// //         if (track.getLanguageName() != null && track.getLanguageName().equalsIgnoreCase(user.getLearningLanguage())) {
// //             List<LearnerLanguage> remaining = learnerLanguageRepository.findByLearner(user);
// //             if (!remaining.isEmpty() && remaining.get(0).getLanguageTrack() != null) {
// //                 user.setLearningLanguage(remaining.get(0).getLanguageTrack().getLanguageName());
// //             } else {
// //                 user.setLearningLanguage(null);
// //             }
// //         }

// //         systemUserRepository.save(user);
// //     }

// //     @Override
// //     public String getCurrentLearningLanguage(String username) {
// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         return user.getLearningLanguage();
// //     }

// //     @Override
// //     @Transactional
// //     public void setCurrentLearningLanguage(String username, String languageName) {
// //         SystemUser user = systemUserRepository.findByUsername(username)
// //                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
// //                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

// //         if (languageName != null && !languageName.trim().isEmpty()) {
// //             user.setLearningLanguage(languageName.trim());
// //             systemUserRepository.save(user);
// //         }
// //     }

// //     private String determineIsoCode(String languageName) {
// //         String n = languageName.toLowerCase();
// //         if (n.contains("english")) return "en";
// //         if (n.contains("tamil")) return "ta";
// //         if (n.contains("hindi")) return "hi";
// //         if (n.contains("malayalam")) return "ml";
// //         if (n.contains("spanish") || n.contains("español")) return "es";
// //         if (n.contains("french") || n.contains("français")) return "fr";
// //         if (n.contains("german") || n.contains("deutsch")) return "de";
// //         if (n.contains("japanese")) return "ja";
// //         if (n.contains("korean")) return "ko";
// //         if (n.contains("chinese")) return "zh";
// //         if (n.contains("arabic")) return "ar";
// //         return "en";
// //     }
// // }





// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.LearnerLanguage;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.exception.DuplicateEnrollmentException;
// import com.example.demo.repository.LanguageTrackRepository;
// import com.example.demo.repository.LearnerLanguageRepository;
// import com.example.demo.repository.SystemUserRepository;

// import jakarta.persistence.EntityManager;
// import jakarta.persistence.PersistenceContext;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import java.util.ArrayList;
// import java.util.LinkedHashSet;
// import java.util.List;
// import java.util.Set;

// @Service
// public class LanguageServiceImpl implements LanguageService {

//     @Autowired
//     private LanguageTrackRepository languageTrackRepository;

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @Autowired
//     private LearnerLanguageRepository learnerLanguageRepository;

//     @PersistenceContext
//     private EntityManager entityManager;


//     // =========================================================
//     // GET ALL LANGUAGES
//     // =========================================================

//     @Override
//     public List<LanguageTrack> getAllLanguages() {
//         return languageTrackRepository.findAll();
//     }


//     // =========================================================
//     // ADD LANGUAGE
//     // =========================================================

//     @Override
//     public LanguageTrack addLanguage(LanguageTrack languageTrack) {
//         return languageTrackRepository.save(languageTrack);
//     }


//     // =========================================================
//     // ASSIGN LINGUIST
//     // =========================================================

//     @Override
//     public LanguageTrack assignLinguist(Long trackId, Long linguistId) {

//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() ->
//                         new RuntimeException(
//                                 "Language track not found with id: " + trackId
//                         ));

//         SystemUser linguist = systemUserRepository.findById(linguistId)
//                 .orElseThrow(() ->
//                         new RuntimeException(
//                                 "Linguist not found with id: " + linguistId
//                         ));

//         track.setUser(linguist);

//         return languageTrackRepository.save(track);
//     }


//     // =========================================================
//     // ENROLL LEARNER
//     // =========================================================

//     @Override
//     @Transactional
//     public LanguageTrack enrollLearner(Long trackId, String username) {

//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() ->
//                         new RuntimeException(
//                                 "Language track not found with id: " + trackId
//                         ));

//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() ->
//                         new RuntimeException(
//                                 "User not found with username: " + username
//                         ));

//         boolean alreadyEnrolledInRepo =
//                 learnerLanguageRepository
//                         .existsByLearnerAndLanguageTrack(user, track);

//         if (!alreadyEnrolledInRepo) {

//             List<LearnerLanguage> existingEnrollments =
//                     learnerLanguageRepository.findByLearner(user);

//             alreadyEnrolledInRepo = existingEnrollments.stream()
//                     .anyMatch(ll ->
//                             ll.getLanguageTrack() != null &&
//                             (
//                                     (
//                                             ll.getLanguageTrack().getId() != null &&
//                                             ll.getLanguageTrack().getId().equals(track.getId())
//                                     )
//                                     ||
//                                     (
//                                             ll.getLanguageTrack().getLanguageName() != null &&
//                                             ll.getLanguageTrack()
//                                                     .getLanguageName()
//                                                     .equalsIgnoreCase(
//                                                             track.getLanguageName()
//                                                     )
//                                     )
//                             )
//                     );
//         }

//         if (alreadyEnrolledInRepo) {
//             throw new DuplicateEnrollmentException(
//                     "You're already learning " +
//                             track.getLanguageName()
//             );
//         }

//         LearnerLanguage enrollment =
//                 new LearnerLanguage(user, track);

//         learnerLanguageRepository.save(enrollment);

//         user.getLearnerLanguages().add(enrollment);

//         user.getEnrolledLanguages().add(track);

//         if (user.getLearningLanguage() == null ||
//                 user.getLearningLanguage().trim().isEmpty()) {

//             user.setLearningLanguage(
//                     track.getLanguageName()
//             );
//         }

//         systemUserRepository.save(user);

//         return track;
//     }


//     // =========================================================
//     // ENROLL BY LANGUAGE NAME
//     // =========================================================

//     @Override
//     @Transactional
//     public LanguageTrack enrollLearnerByLanguageName(
//             String languageName,
//             String level,
//             String username) {

//         if (languageName == null ||
//                 languageName.trim().isEmpty()) {

//             throw new RuntimeException(
//                     "Language name is required for enrollment"
//             );
//         }

//         String cleanName = languageName.trim();

//         List<LanguageTrack> matches =
//                 languageTrackRepository.findByLanguageName(cleanName);

//         LanguageTrack track = null;

//         if (level != null &&
//                 !level.trim().isEmpty()) {

//             track = matches.stream()
//                     .filter(t ->
//                             level.equalsIgnoreCase(
//                                     t.getProficiencyLevel()
//                             ))
//                     .findFirst()
//                     .orElse(null);
//         }

//         if (track == null &&
//                 !matches.isEmpty()) {

//             track = matches.get(0);
//         }

//         if (track == null) {

//             track = new LanguageTrack();

//             track.setLanguageName(cleanName);

//             track.setProficiencyLevel(
//                     level != null &&
//                             !level.trim().isEmpty()
//                             ? level.toUpperCase()
//                             : "BEGINNER"
//             );

//             track.setIsoCode(
//                     determineIsoCode(cleanName)
//             );

//             track.setDescription(
//                     "Learn " +
//                             cleanName +
//                             " vocabulary and language essentials."
//             );

//             track =
//                     languageTrackRepository.save(track);
//         }

//         return enrollLearner(
//                 track.getId(),
//                 username
//         );
//     }


//     // =========================================================
//     // GET ENROLLED LANGUAGES
//     // =========================================================

//     @Override
//     @Transactional
//     public List<LanguageTrack> getEnrolledLanguages(
//             String username) {

//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() ->
//                         new RuntimeException(
//                                 "User not found with username: " +
//                                         username
//                         ));

//         List<LearnerLanguage> enrollments =
//                 learnerLanguageRepository.findByLearner(user);

//         Set<LanguageTrack> tracks =
//                 new LinkedHashSet<>();

//         for (LearnerLanguage ll : enrollments) {

//             if (ll.getLanguageTrack() != null) {
//                 tracks.add(ll.getLanguageTrack());
//             }
//         }

//         if (tracks.isEmpty() &&
//                 user.getLearningLanguage() != null &&
//                 !user.getLearningLanguage().trim().isEmpty()) {

//             String profileLang =
//                     user.getLearningLanguage().trim();

//             List<LanguageTrack> matched =
//                     languageTrackRepository
//                             .findByLanguageName(profileLang);

//             if (!matched.isEmpty()) {

//                 LanguageTrack trackToEnroll =
//                         matched.get(0);

//                 LearnerLanguage ll =
//                         new LearnerLanguage(
//                                 user,
//                                 trackToEnroll
//                         );

//                 learnerLanguageRepository.save(ll);

//                 tracks.add(trackToEnroll);
//             }
//         }

//         return new ArrayList<>(tracks);
//     }


//     // =========================================================
//     // GET LEARNER LANGUAGES
//     // =========================================================

//     @Override
//     public List<LearnerLanguage> getLearnerLanguages(
//             String username) {

//         SystemUser user =
//                 systemUserRepository.findByUsername(username)
//                         .or(() ->
//                                 systemUserRepository
//                                         .findByUsernameIgnoreCase(
//                                                 username
//                                         ))
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "User not found with username: " +
//                                                 username
//                                 ));

//         return learnerLanguageRepository
//                 .findByLearner(user);
//     }


//     // =========================================================
//     // UNENROLL LEARNER
//     // =========================================================

//     @Override
//     @Transactional
//     public void unenrollLearner(
//             Long trackId,
//             String username) {

//         SystemUser user =
//                 systemUserRepository.findByUsername(username)
//                         .or(() ->
//                                 systemUserRepository
//                                         .findByUsernameIgnoreCase(
//                                                 username
//                                         ))
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "User not found with username: " +
//                                                 username
//                                 ));

//         LanguageTrack track =
//                 languageTrackRepository.findById(trackId)
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "Language track not found with id: " +
//                                                 trackId
//                                 ));

//         learnerLanguageRepository
//                 .deleteByLearnerAndLanguageTrack(
//                         user,
//                         track
//                 );

//         user.getLearnerLanguages()
//                 .removeIf(ll ->
//                         ll.getLanguageTrack() != null &&
//                                 ll.getLanguageTrack()
//                                         .getId()
//                                         .equals(trackId)
//                 );

//         user.getEnrolledLanguages()
//                 .removeIf(t ->
//                         t.getId() != null &&
//                                 t.getId().equals(trackId)
//                 );

//         if (track.getLanguageName() != null &&
//                 track.getLanguageName()
//                         .equalsIgnoreCase(
//                                 user.getLearningLanguage()
//                         )) {

//             List<LearnerLanguage> remaining =
//                     learnerLanguageRepository
//                             .findByLearner(user);

//             if (!remaining.isEmpty() &&
//                     remaining.get(0).getLanguageTrack() != null) {

//                 user.setLearningLanguage(
//                         remaining.get(0)
//                                 .getLanguageTrack()
//                                 .getLanguageName()
//                 );

//             } else {

//                 user.setLearningLanguage(null);
//             }
//         }

//         systemUserRepository.save(user);
//     }


//     // =========================================================
//     // CURRENT LEARNING LANGUAGE
//     // =========================================================

//     @Override
//     public String getCurrentLearningLanguage(
//             String username) {

//         SystemUser user =
//                 systemUserRepository.findByUsername(username)
//                         .or(() ->
//                                 systemUserRepository
//                                         .findByUsernameIgnoreCase(
//                                                 username
//                                         ))
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "User not found with username: " +
//                                                 username
//                                 ));

//         return user.getLearningLanguage();
//     }


//     // =========================================================
//     // SET CURRENT LEARNING LANGUAGE
//     // =========================================================

//     @Override
//     @Transactional
//     public void setCurrentLearningLanguage(
//             String username,
//             String languageName) {

//         SystemUser user =
//                 systemUserRepository.findByUsername(username)
//                         .or(() ->
//                                 systemUserRepository
//                                         .findByUsernameIgnoreCase(
//                                                 username
//                                         ))
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "User not found with username: " +
//                                                 username
//                                 ));

//         if (languageName != null &&
//                 !languageName.trim().isEmpty()) {

//             user.setLearningLanguage(
//                     languageName.trim()
//             );

//             systemUserRepository.save(user);
//         }
//     }


//     // =========================================================
//     // DELETE LANGUAGE TRACK
//     // =========================================================
//     //
//     // IMPORTANT:
//     // We must delete child records first because MySQL
//     // foreign-key constraints protect language_tracks.
//     //
//     // Order:
//     //
//     // learner_languages
//     //        ↓
//     // study_sessions
//     //        ↓
//     // flashcards
//     //        ↓
//     // study_decks
//     //        ↓
//     // language_tracks
//     //
//     // =========================================================

//     @Override
//     @Transactional
//     public void deleteLanguage(Long trackId) {

//         if (trackId == null) {
//             throw new RuntimeException(
//                     "Language track ID is required"
//             );
//         }

//         LanguageTrack track =
//                 languageTrackRepository.findById(trackId)
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "Language track not found with id: " +
//                                                 trackId
//                                 ));

//         /*
//          * 1. Remove learner enrollments.
//          *
//          * learner_languages.language_track_id
//          * references language_tracks.id
//          */
//         entityManager.createNativeQuery(
//                 "DELETE FROM learner_languages " +
//                 "WHERE language_track_id = :trackId"
//         )
//         .setParameter("trackId", trackId)
//         .executeUpdate();


//         /*
//          * 2. Remove study sessions belonging to decks
//          *    of this language.
//          *
//          * study_sessions.deck_id
//          * references study_decks.id
//          */
//         entityManager.createNativeQuery(
//                 "DELETE FROM study_sessions " +
//                 "WHERE deck_id IN (" +
//                 "    SELECT id FROM study_decks " +
//                 "    WHERE language_id = :trackId" +
//                 ")"
//         )
//         .setParameter("trackId", trackId)
//         .executeUpdate();


//         /*
//          * 3. Remove flashcards belonging to decks
//          *    of this language.
//          *
//          * flashcards.deck_id
//          * references study_decks.id
//          */
//         entityManager.createNativeQuery(
//                 "DELETE FROM flashcards " +
//                 "WHERE deck_id IN (" +
//                 "    SELECT id FROM study_decks " +
//                 "    WHERE language_id = :trackId" +
//                 ")"
//         )
//         .setParameter("trackId", trackId)
//         .executeUpdate();


//         /*
//          * 4. Remove study decks belonging to this language.
//          *
//          * study_decks.language_id
//          * references language_tracks.id
//          */
//         entityManager.createNativeQuery(
//                 "DELETE FROM study_decks " +
//                 "WHERE language_id = :trackId"
//         )
//         .setParameter("trackId", trackId)
//         .executeUpdate();


//         /*
//          * 5. Finally remove the language track itself.
//          */
//         languageTrackRepository.delete(track);

//         /*
//          * Force pending DELETE statements to execute now.
//          * This also makes database errors appear here rather
//          * than later when the transaction commits.
//          */
//         entityManager.flush();
//     }


//     // =========================================================
//     // ISO CODE
//     // =========================================================

//     private String determineIsoCode(
//             String languageName) {

//         String n =
//                 languageName.toLowerCase();

//         if (n.contains("english"))
//             return "en";

//         if (n.contains("tamil"))
//             return "ta";

//         if (n.contains("hindi"))
//             return "hi";

//         if (n.contains("malayalam"))
//             return "ml";

//         if (n.contains("spanish") ||
//                 n.contains("español"))
//             return "es";

//         if (n.contains("french") ||
//                 n.contains("français"))
//             return "fr";

//         if (n.contains("german") ||
//                 n.contains("deutsch"))
//             return "de";

//         if (n.contains("japanese"))
//             return "ja";

//         if (n.contains("korean"))
//             return "ko";

//         if (n.contains("chinese"))
//             return "zh";

//         if (n.contains("arabic"))
//             return "ar";

//         return "en";
//     }
// }







package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;
import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.DuplicateEnrollmentException;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.LearnerLanguageRepository;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.StudySessionRepository;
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

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private StudySessionRepository studySessionRepository;


    // =========================================================
    // GET ALL LANGUAGES
    // =========================================================

    @Override
    public List<LanguageTrack> getAllLanguages() {
        return languageTrackRepository.findAll();
    }


    // =========================================================
    // ADD LANGUAGE
    // =========================================================

    @Override
    public LanguageTrack addLanguage(LanguageTrack languageTrack) {
        return languageTrackRepository.save(languageTrack);
    }


    // =========================================================
    // DELETE LANGUAGE
    // =========================================================

    @Override
    @Transactional
    public void deleteLanguage(Long trackId) {

        // -----------------------------------------------------
        // 1. Find the language track
        // -----------------------------------------------------

        LanguageTrack track =
                languageTrackRepository.findById(trackId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Language track not found with id: "
                                                + trackId
                                )
                        );


        // -----------------------------------------------------
        // 2. Delete learner-language enrollments
        //
        // learner_languages.language_track_id
        //              ↓
        //        language_tracks.id
        //
        // These must be deleted first.
        // -----------------------------------------------------

        learnerLanguageRepository.deleteByLanguageTrack(track);


        // -----------------------------------------------------
        // 3. Find study decks belonging to this language
        //
        // study_decks.language_id
        //              ↓
        //        language_tracks.id
        // -----------------------------------------------------

        List<StudyDeck> decks =
                studyDeckRepository.findByLanguage(track);


        // -----------------------------------------------------
        // 4. Delete study sessions belonging to those decks
        //
        // study_sessions.deck_id
        //              ↓
        //        study_decks.id
        //
        // These must be deleted before deleting the decks.
        // -----------------------------------------------------

        for (StudyDeck deck : decks) {

            studySessionRepository.deleteByDeck(deck);
        }


        // -----------------------------------------------------
        // 5. Delete all decks
        //
        // StudyDeck has:
        //
        // CascadeType.ALL
        // orphanRemoval = true
        //
        // for Flashcard.
        //
        // Therefore the flashcards belonging to the decks
        // will also be removed.
        // -----------------------------------------------------

        if (!decks.isEmpty()) {

            studyDeckRepository.deleteAll(decks);
        }


        // -----------------------------------------------------
        // 6. Clear linguist relationship
        //
        // language_tracks.user_id
        //              ↓
        //        system_users.id
        //
        // We don't delete the linguist.
        // We only remove the assignment.
        // -----------------------------------------------------

        track.setUser(null);

        languageTrackRepository.saveAndFlush(track);


        // -----------------------------------------------------
        // 7. Finally delete the language track
        // -----------------------------------------------------

        languageTrackRepository.delete(track);

        languageTrackRepository.flush();
    }


    // =========================================================
    // ASSIGN LINGUIST
    // =========================================================

    @Override
    @Transactional
    public LanguageTrack assignLinguist(
            Long trackId,
            Long linguistId
    ) {

        LanguageTrack track =
                languageTrackRepository.findById(trackId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Language track not found with id: "
                                                + trackId
                                )
                        );


        SystemUser linguist =
                systemUserRepository.findById(linguistId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Linguist not found with id: "
                                                + linguistId
                                )
                        );


        // Make sure the selected user is actually a linguist
        String role =
                linguist.getRole() == null
                        ? ""
                        : linguist.getRole().toUpperCase();


        if (!role.contains("LINGUIST")) {

            throw new RuntimeException(
                    "Selected user is not a linguist."
            );
        }


        // Assign linguist to language track
        track.setUser(linguist);


        return languageTrackRepository.save(track);
    }


    // =========================================================
    // ENROLL LEARNER
    // =========================================================

    @Override
    @Transactional
    public LanguageTrack enrollLearner(
            Long trackId,
            String username
    ) {

        LanguageTrack track =
                languageTrackRepository.findById(trackId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Language track not found with id: "
                                                + trackId
                                )
                        );


        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        // -----------------------------------------------------
        // Check existing enrollment
        // -----------------------------------------------------

        boolean alreadyEnrolled =
                learnerLanguageRepository
                        .existsByLearnerAndLanguageTrack(
                                user,
                                track
                        );


        // Additional protection for old records
        if (!alreadyEnrolled) {

            List<LearnerLanguage> existingEnrollments =
                    learnerLanguageRepository.findByLearner(user);


            alreadyEnrolled =
                    existingEnrollments.stream()
                            .anyMatch(ll ->
                                    ll.getLanguageTrack() != null
                                            &&
                                    (
                                        (
                                            ll.getLanguageTrack().getId() != null
                                            &&
                                            ll.getLanguageTrack()
                                                    .getId()
                                                    .equals(track.getId())
                                        )
                                        ||
                                        (
                                            ll.getLanguageTrack()
                                                    .getLanguageName() != null
                                            &&
                                            ll.getLanguageTrack()
                                                    .getLanguageName()
                                                    .equalsIgnoreCase(
                                                            track.getLanguageName()
                                                    )
                                        )
                                    )
                            );
        }


        if (alreadyEnrolled) {

            throw new DuplicateEnrollmentException(
                    "You're already learning "
                            + track.getLanguageName()
            );
        }


        // -----------------------------------------------------
        // Create enrollment
        // -----------------------------------------------------

        LearnerLanguage enrollment =
                new LearnerLanguage(
                        user,
                        track
                );


        learnerLanguageRepository.save(enrollment);


        // Keep user-side collections synchronized
        if (user.getLearnerLanguages() != null) {

            user.getLearnerLanguages().add(enrollment);
        }


        if (user.getEnrolledLanguages() != null) {

            user.getEnrolledLanguages().add(track);
        }


        // Set current learning language if empty
        if (
                user.getLearningLanguage() == null
                        ||
                user.getLearningLanguage()
                        .trim()
                        .isEmpty()
        ) {

            user.setLearningLanguage(
                    track.getLanguageName()
            );
        }


        systemUserRepository.save(user);


        return track;
    }


    // =========================================================
    // ENROLL BY LANGUAGE NAME
    // =========================================================

    @Override
    @Transactional
    public LanguageTrack enrollLearnerByLanguageName(
            String languageName,
            String level,
            String username
    ) {

        if (
                languageName == null
                        ||
                languageName.trim().isEmpty()
        ) {

            throw new RuntimeException(
                    "Language name is required for enrollment"
            );
        }


        String cleanName =
                languageName.trim();


        List<LanguageTrack> matches =
                languageTrackRepository
                        .findByLanguageName(cleanName);


        LanguageTrack track = null;


        // Try to find requested level
        if (
                level != null
                        &&
                !level.trim().isEmpty()
        ) {

            track =
                    matches.stream()
                            .filter(t ->
                                    level.equalsIgnoreCase(
                                            t.getProficiencyLevel()
                                    )
                            )
                            .findFirst()
                            .orElse(null);
        }


        // Otherwise use first matching language
        if (
                track == null
                        &&
                !matches.isEmpty()
        ) {

            track = matches.get(0);
        }


        // Create new language track if necessary
        if (track == null) {

            track = new LanguageTrack();

            track.setLanguageName(cleanName);

            track.setProficiencyLevel(
                    level != null
                            &&
                            !level.trim().isEmpty()
                            ? level.toUpperCase()
                            : "BEGINNER"
            );

            track.setIsoCode(
                    determineIsoCode(cleanName)
            );

            track.setDescription(
                    "Learn "
                            + cleanName
                            + " vocabulary and language essentials."
            );


            track =
                    languageTrackRepository.save(track);
        }


        return enrollLearner(
                track.getId(),
                username
        );
    }


    // =========================================================
    // GET ENROLLED LANGUAGES
    // =========================================================

    @Override
    @Transactional
    public List<LanguageTrack> getEnrolledLanguages(
            String username
    ) {

        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        List<LearnerLanguage> enrollments =
                learnerLanguageRepository
                        .findByLearner(user);


        Set<LanguageTrack> tracks =
                new LinkedHashSet<>();


        for (LearnerLanguage ll : enrollments) {

            if (ll.getLanguageTrack() != null) {

                tracks.add(
                        ll.getLanguageTrack()
                );
            }
        }


        // Legacy migration support
        if (
                tracks.isEmpty()
                        &&
                user.getLearningLanguage() != null
                        &&
                !user.getLearningLanguage()
                                .trim()
                                .isEmpty()
        ) {

            String profileLanguage =
                    user.getLearningLanguage().trim();


            List<LanguageTrack> matched =
                    languageTrackRepository
                            .findByLanguageName(
                                    profileLanguage
                            );


            if (!matched.isEmpty()) {

                LanguageTrack track =
                        matched.get(0);


                LearnerLanguage enrollment =
                        new LearnerLanguage(
                                user,
                                track
                        );


                learnerLanguageRepository
                        .save(enrollment);


                tracks.add(track);
            }
        }


        return new ArrayList<>(tracks);
    }


    // =========================================================
    // GET LEARNER LANGUAGES
    // =========================================================

    @Override
    public List<LearnerLanguage> getLearnerLanguages(
            String username
    ) {

        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        return learnerLanguageRepository
                .findByLearner(user);
    }


    // =========================================================
    // UNENROLL LEARNER
    // =========================================================

    @Override
    @Transactional
    public void unenrollLearner(
            Long trackId,
            String username
    ) {

        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        LanguageTrack track =
                languageTrackRepository.findById(trackId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Language track not found with id: "
                                                + trackId
                                )
                        );


        learnerLanguageRepository
                .deleteByLearnerAndLanguageTrack(
                        user,
                        track
                );


        if (user.getLearnerLanguages() != null) {

            user.getLearnerLanguages()
                    .removeIf(ll ->
                            ll.getLanguageTrack() != null
                                    &&
                            trackId.equals(
                                    ll.getLanguageTrack().getId()
                            )
                    );
        }


        if (user.getEnrolledLanguages() != null) {

            user.getEnrolledLanguages()
                    .removeIf(t ->
                            t.getId() != null
                                    &&
                            trackId.equals(t.getId())
                    );
        }


        // If current language was removed,
        // select another enrolled language.
        if (
                track.getLanguageName() != null
                        &&
                track.getLanguageName()
                        .equalsIgnoreCase(
                                user.getLearningLanguage()
                        )
        ) {

            List<LearnerLanguage> remaining =
                    learnerLanguageRepository
                            .findByLearner(user);


            if (
                    !remaining.isEmpty()
                            &&
                    remaining.get(0)
                            .getLanguageTrack() != null
            ) {

                user.setLearningLanguage(
                        remaining.get(0)
                                .getLanguageTrack()
                                .getLanguageName()
                );

            } else {

                user.setLearningLanguage(null);
            }
        }


        systemUserRepository.save(user);
    }


    // =========================================================
    // GET CURRENT LEARNING LANGUAGE
    // =========================================================

    @Override
    public String getCurrentLearningLanguage(
            String username
    ) {

        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        return user.getLearningLanguage();
    }


    // =========================================================
    // SET CURRENT LEARNING LANGUAGE
    // =========================================================

    @Override
    @Transactional
    public void setCurrentLearningLanguage(
            String username,
            String languageName
    ) {

        SystemUser user =
                systemUserRepository.findByUsername(username)
                        .or(() ->
                                systemUserRepository
                                        .findByUsernameIgnoreCase(username)
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found with username: "
                                                + username
                                )
                        );


        if (
                languageName != null
                        &&
                !languageName.trim().isEmpty()
        ) {

            user.setLearningLanguage(
                    languageName.trim()
            );


            systemUserRepository.save(user);
        }
    }


    // =========================================================
    // ISO CODE HELPER
    // =========================================================

    private String determineIsoCode(
            String languageName
    ) {

        String n =
                languageName
                        .toLowerCase();


        if (n.contains("english")) return "en";

        if (n.contains("tamil")) return "ta";

        if (n.contains("hindi")) return "hi";

        if (n.contains("malayalam")) return "ml";

        if (
                n.contains("spanish")
                        ||
                n.contains("español")
        ) return "es";

        if (
                n.contains("french")
                        ||
                n.contains("français")
        ) return "fr";

        if (
                n.contains("german")
                        ||
                n.contains("deutsch")
        ) return "de";

        if (n.contains("japanese")) return "ja";

        if (n.contains("korean")) return "ko";

        if (n.contains("chinese")) return "zh";

        if (n.contains("arabic")) return "ar";

        return "en";
    }
}