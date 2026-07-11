package com.example.demo.repository;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudyDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FlashcardRepository extends JpaRepository<FlashCard, Long> {

    List<Flashcard> findByDeck(StudyDeck deck);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId")
    List<Flashcard> findFlashcardsByDeckId(@Param("deckId") Long deckId);

}