package com.example.demo.repository;

import com.example.demo.entity.StudySession;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByUser(SystemUser user);

    List<StudySession> findByUserId(Long userId);

    List<StudySession> findByDeckId(Long deckId);

    @Query("SELECT s FROM StudySession s WHERE s.user.id = :userId ORDER BY s.sessionDate DESC")
    List<StudySession> findRecentSessionsByUserId(@Param("userId") Long userId);

    @Query("SELECT AVG(s.accuracyRate) FROM StudySession s WHERE s.user = :user")
    Double findAverageAccuracyByUser(@Param("user") SystemUser user);

    @Query("SELECT COUNT(s) FROM StudySession s WHERE s.user = :user AND s.accuracyRate >= :minAccuracy")
    Long countMasteredSessionsByUser(@Param("user") SystemUser user, @Param("minAccuracy") Double minAccuracy);

}