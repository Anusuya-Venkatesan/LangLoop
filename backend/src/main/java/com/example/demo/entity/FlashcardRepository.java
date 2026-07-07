package com.example.demo.repository;

import com.example.demo.entity.Flashcard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FlashcardRepository extends JpaRepository<Flashcard, Long> {

    List<Flashcard> findByStudyDeckDeckId(Long deckId);

    @Query("SELECT f FROM Flashcard f WHERE f.question LIKE %?1%")
    List<Flashcard> searchFlashcards(String keyword);

}