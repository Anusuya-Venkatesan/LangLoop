package com.example.demo.repository;

import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudyDeckRepository extends JpaRepository<StudyDeck, Long> {

    List<StudyDeck> findByUser(SystemUser user);

    List<StudyDeck> findByTitleContainingIgnoreCase(String title);

    List<StudyDeck> findByTitleContaining(String keyword);

    @Query("SELECT d FROM StudyDeck d WHERE LOWER(d.title) LIKE LOWER(CONCAT('%', :title, '%'))")
    List<StudyDeck> searchDecks(@Param("title") String title);

    @Query("SELECT d FROM StudyDeck d WHERE d.user.id = :ownerId")
    List<StudyDeck> findByOwnerid(@Param("ownerId") Long ownerId);

    @Query("SELECT d FROM StudyDeck d WHERE d.user.id = :ownerId")
    List<StudyDeck> findByOwnerId(@Param("ownerId") Long ownerId);
}
