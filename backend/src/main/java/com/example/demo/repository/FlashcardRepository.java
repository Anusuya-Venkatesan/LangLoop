package com.example.demo.repository;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudyDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FlashcardRepository extends JpaRepository<Flashcard, Long> {

    List<Flashcard> findByDeck(StudyDeck deck);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId")
    List<Flashcard> findFlashcardsByDeckId(@Param("deckId") Long deckId);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId ORDER BY f.orderIndex ASC")
    List<Flashcard> findByDeckIdOrderByOrderindexAsc(@Param("deckId") Long deckId);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId ORDER BY f.orderIndex ASC")
    List<Flashcard> findByDeckIdOrderByOrderIndexAsc(@Param("deckId") Long deckId);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId ORDER BY f.orderIndex ASC")
    List<Flashcard> findByDeck_IdOrderByOrderIndexAsc(Long deckId);

    List<Flashcard> findByStatus(String status);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId")
    List<Flashcard> findByDeckId(@Param("deckId") Long deckId);

    @Query("SELECT f FROM Flashcard f WHERE f.deck.id = :deckId AND f.status = :status")
    List<Flashcard> findByDeckIdAndStatus(@Param("deckId") Long deckId, @Param("status") String status);
}