package com.example.demo.repository;

import com.example.demo.entity.FlashCard;
import com.example.demo.entity.StudyDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FlashCardRepository extends JpaRepository<FlashCard, Long> {

    List<FlashCard> findByDeck(StudyDeck deck);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId")
    List<FlashCard> findFlashcardsByDeckId(@Param("deckId") Long deckId);

}