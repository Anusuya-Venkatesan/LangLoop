
// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.LearnerLanguage;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.exception.DuplicateEnrollmentException;
// import com.example.demo.repository.LanguageTrackRepository;
// import com.example.demo.repository.LearnerLanguageRepository;
// import com.example.demo.repository.SystemUserRepository;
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

//     @Override
//     public List<LanguageTrack> getAllLanguages() {
//         return languageTrackRepository.findAll();
//     }

//     @Override
//     public LanguageTrack addLanguage(LanguageTrack languageTrack) {
//         return languageTrackRepository.save(languageTrack);
//     }

//     @Override
//     @Transactional
//     public void deleteLanguage(Long trackId) {
//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

//         // Remove learner enrollments referencing this track first.
//         // This prevents the LearnerLanguage foreign key from blocking deletion.
//         List<LearnerLanguage> enrollments = learnerLanguageRepository.findAll();
//         for (LearnerLanguage enrollment : enrollments) {
//             if (enrollment.getLanguageTrack() != null
//                     && trackId.equals(enrollment.getLanguageTrack().getId())) {
//                 learnerLanguageRepository.delete(enrollment);
//             }
//         }

//         // Clear the linguist relationship before deleting the track.
//         track.setUser(null);
//         languageTrackRepository.save(track);
//         languageTrackRepository.delete(track);
//     }

//     @Override
//     public LanguageTrack assignLinguist(Long trackId, Long linguistId) {
//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));
//         SystemUser linguist = systemUserRepository.findById(linguistId)
//                 .orElseThrow(() -> new RuntimeException("Linguist not found with id: " + linguistId));
//         track.setUser(linguist);
//         return languageTrackRepository.save(track);
//     }

//     @Override
//     @Transactional
//     public LanguageTrack enrollLearner(Long trackId, String username) {
//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         // 1. Check if learner is already enrolled in this language track
//         boolean alreadyEnrolledInRepo = learnerLanguageRepository.existsByLearnerAndLanguageTrack(user, track);
//         if (!alreadyEnrolledInRepo) {
//             List<LearnerLanguage> existingEnrollments = learnerLanguageRepository.findByLearner(user);
//             alreadyEnrolledInRepo = existingEnrollments.stream()
//                     .anyMatch(ll -> ll.getLanguageTrack() != null &&
//                             ((ll.getLanguageTrack().getId() != null && ll.getLanguageTrack().getId().equals(track.getId())) ||
//                              (ll.getLanguageTrack().getLanguageName() != null && ll.getLanguageTrack().getLanguageName().equalsIgnoreCase(track.getLanguageName()))));
//         }

//         if (alreadyEnrolledInRepo) {
//             throw new DuplicateEnrollmentException("You're already learning " + track.getLanguageName());
//         }

//         // 2. Create and persist dedicated LearnerLanguage record
//         LearnerLanguage enrollment = new LearnerLanguage(user, track);
//         learnerLanguageRepository.save(enrollment);

//         user.getLearnerLanguages().add(enrollment);

//         // Keep legacy in-memory set synced
//         user.getEnrolledLanguages().add(track);

//         // If user has no current learning language set, default to this newly enrolled track
//         if (user.getLearningLanguage() == null || user.getLearningLanguage().trim().isEmpty()) {
//             user.setLearningLanguage(track.getLanguageName());
//         }

//         systemUserRepository.save(user);

//         return track;
//     }

//     @Override
//     @Transactional
//     public LanguageTrack enrollLearnerByLanguageName(String languageName, String level, String username) {
//         if (languageName == null || languageName.trim().isEmpty()) {
//             throw new RuntimeException("Language name is required for enrollment");
//         }
//         String cleanName = languageName.trim();

//         List<LanguageTrack> matches = languageTrackRepository.findByLanguageName(cleanName);
//         LanguageTrack track = null;
//         if (level != null && !level.trim().isEmpty()) {
//             track = matches.stream()
//                     .filter(t -> level.equalsIgnoreCase(t.getProficiencyLevel()))
//                     .findFirst()
//                     .orElse(null);
//         }
//         if (track == null && !matches.isEmpty()) {
//             track = matches.get(0);
//         }
//         if (track == null) {
//             track = new LanguageTrack();
//             track.setLanguageName(cleanName);
//             track.setProficiencyLevel(level != null && !level.trim().isEmpty() ? level.toUpperCase() : "BEGINNER");
//             track.setIsoCode(determineIsoCode(cleanName));
//             track.setDescription("Learn " + cleanName + " vocabulary and language essentials.");
//             track = languageTrackRepository.save(track);
//         }

//         return enrollLearner(track.getId(), username);
//     }

//     @Override
//     @Transactional
//     public List<LanguageTrack> getEnrolledLanguages(String username) {
//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         List<LearnerLanguage> enrollments = learnerLanguageRepository.findByLearner(user);
//         Set<LanguageTrack> tracks = new LinkedHashSet<>();

//         for (LearnerLanguage ll : enrollments) {
//             if (ll.getLanguageTrack() != null) {
//                 tracks.add(ll.getLanguageTrack());
//             }
//         }

//         // Check legacy enrolledLanguages and profile learningLanguage for existing users migration
//         if (tracks.isEmpty() && user.getLearningLanguage() != null && !user.getLearningLanguage().trim().isEmpty()) {
//             String profileLang = user.getLearningLanguage().trim();
//             List<LanguageTrack> matched = languageTrackRepository.findByLanguageName(profileLang);
//             if (!matched.isEmpty()) {
//                 LanguageTrack trackToEnroll = matched.get(0);
//                 LearnerLanguage ll = new LearnerLanguage(user, trackToEnroll);
//                 learnerLanguageRepository.save(ll);
//                 tracks.add(trackToEnroll);
//             }
//         }

//         return new ArrayList<>(tracks);
//     }

//     @Override
//     public List<LearnerLanguage> getLearnerLanguages(String username) {
//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         return learnerLanguageRepository.findByLearner(user);
//     }

//     @Override
//     @Transactional
//     public void unenrollLearner(Long trackId, String username) {
//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         LanguageTrack track = languageTrackRepository.findById(trackId)
//                 .orElseThrow(() -> new RuntimeException("Language track not found with id: " + trackId));

//         learnerLanguageRepository.deleteByLearnerAndLanguageTrack(user, track);

//         user.getLearnerLanguages().removeIf(ll -> ll.getLanguageTrack() != null && ll.getLanguageTrack().getId().equals(trackId));
//         user.getEnrolledLanguages().removeIf(t -> t.getId() != null && t.getId().equals(trackId));

//         // If the current active language was this track, switch to another enrolled language if available
//         if (track.getLanguageName() != null && track.getLanguageName().equalsIgnoreCase(user.getLearningLanguage())) {
//             List<LearnerLanguage> remaining = learnerLanguageRepository.findByLearner(user);
//             if (!remaining.isEmpty() && remaining.get(0).getLanguageTrack() != null) {
//                 user.setLearningLanguage(remaining.get(0).getLanguageTrack().getLanguageName());
//             } else {
//                 user.setLearningLanguage(null);
//             }
//         }

//         systemUserRepository.save(user);
//     }

//     @Override
//     public String getCurrentLearningLanguage(String username) {
//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         return user.getLearningLanguage();
//     }

//     @Override
//     @Transactional
//     public void setCurrentLearningLanguage(String username, String languageName) {
//         SystemUser user = systemUserRepository.findByUsername(username)
//                 .or(() -> systemUserRepository.findByUsernameIgnoreCase(username))
//                 .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

//         if (languageName != null && !languageName.trim().isEmpty()) {
//             user.setLearningLanguage(languageName.trim());
//             systemUserRepository.save(user);
//         }
//     }

//     private String determineIsoCode(String languageName) {
//         String n = languageName.toLowerCase();
//         if (n.contains("english")) return "en";
//         if (n.contains("tamil")) return "ta";
//         if (n.contains("hindi")) return "hi";
//         if (n.contains("malayalam")) return "ml";
//         if (n.contains("spanish") || n.contains("español")) return "es";
//         if (n.contains("french") || n.contains("français")) return "fr";
//         if (n.contains("german") || n.contains("deutsch")) return "de";
//         if (n.contains("japanese")) return "ja";
//         if (n.contains("korean")) return "ko";
//         if (n.contains("chinese")) return "zh";
//         if (n.contains("arabic")) return "ar";
//         return "en";
//     }
// }





package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.DuplicateEnrollmentException;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.LearnerLanguageRepository;
import com.example.demo.repository.SystemUserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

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

    @PersistenceContext
    private EntityManager entityManager;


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
    //
    // IMPORTANT:
    //
    // learner_languages.language_track_id
    //        ↓
    // language_tracks.id
    //
    // We MUST remove learner enrollment rows first.
    //
    // Also study_decks.language_id references language_tracks.id,
    // so those references are changed to NULL before deleting
    // the language.
    //
    // We do NOT delete the study decks or flashcards.
    // =========================================================

    @Override
    @Transactional
    public void deleteLanguage(Long trackId) {

        if (trackId == null) {
            throw new RuntimeException(
                    "Language track ID is required"
            );
        }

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

        String languageName = track.getLanguageName();

        System.out.println(
                "=============================================="
        );
        System.out.println(
                "DELETE LANGUAGE REQUEST"
        );
        System.out.println(
                "Track ID: " + trackId
        );
        System.out.println(
                "Language: " + languageName
        );
        System.out.println(
                "=============================================="
        );


        // -----------------------------------------------------
        // 2. Delete learner enrollments
        // -----------------------------------------------------
        //
        // This removes rows from:
        //
        // learner_languages
        //
        // where:
        //
        // language_track_id = trackId
        //
        // This is the foreign key that caused your MySQL error.
        // -----------------------------------------------------

        int deletedEnrollments =
                entityManager.createNativeQuery(
                        """
                        DELETE FROM learner_languages
                        WHERE language_track_id = :trackId
                        """
                )
                .setParameter("trackId", trackId)
                .executeUpdate();

        System.out.println(
                "Deleted learner enrollment rows: "
                        + deletedEnrollments
        );


        // -----------------------------------------------------
        // 3. Flush the DELETE immediately
        // -----------------------------------------------------

        entityManager.flush();


        // -----------------------------------------------------
        // 4. Remove language references from study_decks
        // -----------------------------------------------------
        //
        // study_decks.language_id references language_tracks.id.
        //
        // We set language_id to NULL.
        //
        // We DO NOT delete the deck.
        // We DO NOT delete flashcards.
        // -----------------------------------------------------

        int detachedDecks =
                entityManager.createNativeQuery(
                        """
                        UPDATE study_decks
                        SET language_id = NULL
                        WHERE language_id = :trackId
                        """
                )
                .setParameter("trackId", trackId)
                .executeUpdate();

        System.out.println(
                "Detached study decks: "
                        + detachedDecks
        );


        // -----------------------------------------------------
        // 5. Flush the deck update
        // -----------------------------------------------------

        entityManager.flush();


        // -----------------------------------------------------
        // 6. Clear Hibernate persistence context
        // -----------------------------------------------------
        //
        // Prevents Hibernate from keeping stale references to
        // the deleted LearnerLanguage / LanguageTrack objects.
        // -----------------------------------------------------

        entityManager.clear();


        // -----------------------------------------------------
        // 7. Delete the language track itself
        // -----------------------------------------------------

        int deletedLanguage =
                entityManager.createNativeQuery(
                        """
                        DELETE FROM language_tracks
                        WHERE id = :trackId
                        """
                )
                .setParameter("trackId", trackId)
                .executeUpdate();


        // -----------------------------------------------------
        // 8. Verify deletion
        // -----------------------------------------------------

        if (deletedLanguage == 0) {

            throw new RuntimeException(
                    "Language track could not be deleted. ID: "
                            + trackId
            );
        }


        // -----------------------------------------------------
        // 9. Final flush
        // -----------------------------------------------------

        entityManager.flush();
        entityManager.clear();


        System.out.println(
                "=============================================="
        );
        System.out.println(
                "LANGUAGE DELETED SUCCESSFULLY"
        );
        System.out.println(
                "Track ID: " + trackId
        );
        System.out.println(
                "Language: " + languageName
        );
        System.out.println(
                "=============================================="
        );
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

        if (trackId == null) {
            throw new RuntimeException(
                    "Language track ID is required"
            );
        }

        if (linguistId == null) {
            throw new RuntimeException(
                    "Linguist ID is required"
            );
        }

        // Find language track
        LanguageTrack track =
                languageTrackRepository.findById(trackId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Language track not found with id: "
                                                + trackId
                                )
                        );

        // Find linguist
        SystemUser linguist =
                systemUserRepository.findById(linguistId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Linguist not found with id: "
                                                + linguistId
                                )
                        );

        // Optional role validation
        if (linguist.getRole() == null ||
                !"LINGUIST".equalsIgnoreCase(
                        linguist.getRole()
                )) {

            throw new RuntimeException(
                    "Selected user is not a linguist"
            );
        }

        // Assign linguist
        track.setUser(linguist);

        LanguageTrack savedTrack =
                languageTrackRepository.save(track);

        System.out.println(
                "Assigned linguist "
                        + linguist.getUsername()
                        + " to language track "
                        + trackId
        );

        return savedTrack;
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


        // -----------------------------------------------------
        // Extra check for existing records
        // -----------------------------------------------------

        if (!alreadyEnrolled) {

            List<LearnerLanguage> existingEnrollments =
                    learnerLanguageRepository
                            .findByLearner(user);

            alreadyEnrolled =
                    existingEnrollments.stream()
                            .anyMatch(ll ->
                                    ll.getLanguageTrack() != null
                                            &&
                                    (
                                            (
                                                ll.getLanguageTrack()
                                                        .getId() != null
                                                &&
                                                ll.getLanguageTrack()
                                                        .getId()
                                                        .equals(track.getId())
                                            )
                                            ||
                                            (
                                                ll.getLanguageTrack()
                                                        .getLanguageName()
                                                        != null
                                                &&
                                                track.getLanguageName()
                                                        != null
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


        // -----------------------------------------------------
        // Keep user collections synchronized
        // -----------------------------------------------------

        if (user.getLearnerLanguages() != null) {
            user.getLearnerLanguages().add(enrollment);
        }

        if (user.getEnrolledLanguages() != null) {
            user.getEnrolledLanguages().add(track);
        }


        // -----------------------------------------------------
        // Set current language if none exists
        // -----------------------------------------------------

        if (user.getLearningLanguage() == null
                ||
                user.getLearningLanguage()
                        .trim()
                        .isEmpty()) {

            user.setLearningLanguage(
                    track.getLanguageName()
            );
        }


        systemUserRepository.save(user);

        return track;
    }


    // =========================================================
    // ENROLL LEARNER BY LANGUAGE NAME
    // =========================================================

    @Override
    @Transactional
    public LanguageTrack enrollLearnerByLanguageName(
            String languageName,
            String level,
            String username
    ) {

        if (languageName == null
                ||
                languageName.trim().isEmpty()) {

            throw new RuntimeException(
                    "Language name is required for enrollment"
            );
        }

        String cleanName =
                languageName.trim();


        // -----------------------------------------------------
        // Find existing language tracks
        // -----------------------------------------------------

        List<LanguageTrack> matches =
                languageTrackRepository
                        .findByLanguageName(cleanName);

        LanguageTrack track = null;


        // -----------------------------------------------------
        // Try requested level first
        // -----------------------------------------------------

        if (level != null
                &&
                !level.trim().isEmpty()) {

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


        // -----------------------------------------------------
        // Otherwise use first matching track
        // -----------------------------------------------------

        if (track == null
                &&
                !matches.isEmpty()) {

            track = matches.get(0);
        }


        // -----------------------------------------------------
        // If language does not exist, create it
        // -----------------------------------------------------

        if (track == null) {

            track = new LanguageTrack();

            track.setLanguageName(cleanName);

            track.setProficiencyLevel(
                    level != null
                            &&
                            !level.trim().isEmpty()
                            ?
                            level.toUpperCase()
                            :
                            "BEGINNER"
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


        // -----------------------------------------------------
        // Get tracks from actual enrollment records
        // -----------------------------------------------------

        for (LearnerLanguage ll : enrollments) {

            if (ll.getLanguageTrack() != null) {
                tracks.add(
                        ll.getLanguageTrack()
                );
            }
        }


        // -----------------------------------------------------
        // Legacy migration
        // -----------------------------------------------------

        if (tracks.isEmpty()
                &&
                user.getLearningLanguage() != null
                &&
                !user.getLearningLanguage()
                        .trim()
                        .isEmpty()) {

            String profileLang =
                    user.getLearningLanguage()
                            .trim();


            List<LanguageTrack> matched =
                    languageTrackRepository
                            .findByLanguageName(
                                    profileLang
                            );


            if (!matched.isEmpty()) {

                LanguageTrack trackToEnroll =
                        matched.get(0);


                LearnerLanguage ll =
                        new LearnerLanguage(
                                user,
                                trackToEnroll
                        );


                learnerLanguageRepository.save(ll);

                tracks.add(trackToEnroll);
            }
        }


        return new ArrayList<>(tracks);
    }


    // =========================================================
    // GET LEARNER LANGUAGE RECORDS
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


        // Delete actual enrollment
        learnerLanguageRepository
                .deleteByLearnerAndLanguageTrack(
                        user,
                        track
                );


        // Synchronize in-memory collections
        if (user.getLearnerLanguages() != null) {

            user.getLearnerLanguages()
                    .removeIf(ll ->
                            ll.getLanguageTrack() != null
                                    &&
                            ll.getLanguageTrack()
                                    .getId()
                                    .equals(trackId)
                    );
        }


        if (user.getEnrolledLanguages() != null) {

            user.getEnrolledLanguages()
                    .removeIf(t ->
                            t.getId() != null
                                    &&
                            t.getId()
                                    .equals(trackId)
                    );
        }


        // -----------------------------------------------------
        // Change current learning language if necessary
        // -----------------------------------------------------

        if (track.getLanguageName() != null
                &&
                track.getLanguageName()
                        .equalsIgnoreCase(
                                user.getLearningLanguage()
                        )) {

            List<LearnerLanguage> remaining =
                    learnerLanguageRepository
                            .findByLearner(user);


            if (!remaining.isEmpty()
                    &&
                    remaining.get(0)
                            .getLanguageTrack() != null) {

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


        if (languageName != null
                &&
                !languageName.trim().isEmpty()) {

            user.setLearningLanguage(
                    languageName.trim()
            );

            systemUserRepository.save(user);
        }
    }


    // =========================================================
    // DETERMINE ISO CODE
    // =========================================================

    private String determineIsoCode(
            String languageName
    ) {

        if (languageName == null) {
            return "en";
        }

        String n =
                languageName
                        .trim()
                        .toLowerCase();


        if (n.contains("english")) {
            return "en";
        }

        if (n.contains("tamil")) {
            return "ta";
        }

        if (n.contains("hindi")) {
            return "hi";
        }

        if (n.contains("malayalam")) {
            return "ml";
        }

        if (n.contains("spanish")
                ||
                n.contains("español")) {

            return "es";
        }

        if (n.contains("french")
                ||
                n.contains("français")) {

            return "fr";
        }

        if (n.contains("german")
                ||
                n.contains("deutsch")) {

            return "de";
        }

        if (n.contains("japanese")) {
            return "ja";
        }

        if (n.contains("korean")) {
            return "ko";
        }

        if (n.contains("chinese")) {
            return "zh";
        }

        if (n.contains("arabic")) {
            return "ar";
        }

        return "en";
    }
}