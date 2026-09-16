// package com.example.demo.repository;

// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.LearnerLanguage;
// import com.example.demo.entity.SystemUser;
// import org.springframework.data.jpa.repository.JpaRepository;
// import org.springframework.stereotype.Repository;

// import java.util.List;
// import java.util.Optional;

// @Repository
// public interface LearnerLanguageRepository extends JpaRepository<LearnerLanguage, Long> {

//     List<LearnerLanguage> findByLearner(SystemUser learner);

//     List<LearnerLanguage> findByLearnerId(Long learnerId);

//     List<LearnerLanguage> findByLanguageTrack(LanguageTrack languageTrack);

//     List<LearnerLanguage> findByLanguageTrackId(Long languageTrackId);

//     boolean existsByLearnerAndLanguageTrack(SystemUser learner, LanguageTrack languageTrack);

//     boolean existsByLearnerIdAndLanguageTrackId(Long learnerId, Long languageTrackId);

//     Optional<LearnerLanguage> findByLearnerAndLanguageTrack(SystemUser learner, LanguageTrack languageTrack);

//     Optional<LearnerLanguage> findByLearnerIdAndLanguageTrackId(Long learnerId, Long languageTrackId);

//     void deleteByLearnerAndLanguageTrack(SystemUser learner, LanguageTrack languageTrack);

//     void deleteByLearnerIdAndLanguageTrackId(Long learnerId, Long languageTrackId);
// }



package com.example.demo.repository;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.LearnerLanguage;
import com.example.demo.entity.SystemUser;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearnerLanguageRepository
        extends JpaRepository<LearnerLanguage, Long> {

    List<LearnerLanguage> findByLearner(
            SystemUser learner
    );

    List<LearnerLanguage> findByLearnerId(
            Long learnerId
    );

    List<LearnerLanguage> findByLanguageTrack(
            LanguageTrack languageTrack
    );

    List<LearnerLanguage> findByLanguageTrackId(
            Long languageTrackId
    );

    boolean existsByLearnerAndLanguageTrack(
            SystemUser learner,
            LanguageTrack languageTrack
    );

    boolean existsByLearnerIdAndLanguageTrackId(
            Long learnerId,
            Long languageTrackId
    );

    Optional<LearnerLanguage>
    findByLearnerAndLanguageTrack(
            SystemUser learner,
            LanguageTrack languageTrack
    );

    Optional<LearnerLanguage>
    findByLearnerIdAndLanguageTrackId(
            Long learnerId,
            Long languageTrackId
    );

    void deleteByLearnerAndLanguageTrack(
            SystemUser learner,
            LanguageTrack languageTrack
    );

    void deleteByLearnerIdAndLanguageTrackId(
            Long learnerId,
            Long languageTrackId
    );

    // =========================================================
    // DELETE ALL ENROLLMENTS FOR A LANGUAGE TRACK
    // =========================================================

    void deleteByLanguageTrackId(
            Long languageTrackId
    );
}