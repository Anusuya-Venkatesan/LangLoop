package com.example.demo.service;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class DeckManagementServiceImpl
        implements DeckManagementService {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    // =========================================================
    // CREATE
    // =========================================================

    @Override
    public StudyDeck createDeck(DeckRequestDto dto) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        SystemUser user =
                systemUserRepository
                        .findByEmail(email)
                        .or(() -> systemUserRepository.findByUsername(email))
                        .orElseThrow(() ->
                                new RuntimeException("User not found")
                        );

        StudyDeck deck = new StudyDeck();

        deck.setTitle(dto.getTitle());
        deck.setDescription(dto.getDescription());
        deck.setUser(user);

        return studyDeckRepository.save(deck);
    }

    // =========================================================
    // GET ALL
    // =========================================================

    @Override
    public List<StudyDeck> getAllDecks() {
        return studyDeckRepository.findAll();
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    public StudyDeck getDeckById(Long id) {

        return studyDeckRepository
                .findById(id)
                .orElse(null);
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @Override
    public StudyDeck updateDeck(
            Long id,
            DeckRequestDto dto) {

        StudyDeck deck =
                studyDeckRepository
                        .findById(id)
                        .orElse(null);

        if (deck == null) {
            return null;
        }

        deck.setTitle(dto.getTitle());
        deck.setDescription(dto.getDescription());

        return studyDeckRepository.save(deck);
    }

    // =========================================================
    // DELETE
    // =========================================================

    @Override
    public void deleteDeck(Long id) {

        StudyDeck deck =
                studyDeckRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Deck not found with id: " + id
                                )
                        );

        studyDeckRepository.delete(deck);
    }

    // =========================================================
    // CLONE
    // =========================================================

    @Override
    public StudyDeck cloneDeck(Long id) {
        StudyDeck original = studyDeckRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Deck not found with id: " + id));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication != null ? authentication.getName() : null;
        SystemUser currentUser = null;
        if (username != null) {
            currentUser = systemUserRepository.findByUsername(username)
                    .or(() -> systemUserRepository.findByEmail(username))
                    .orElse(original.getUser());
        } else {
            currentUser = original.getUser();
        }

        StudyDeck cloned = new StudyDeck();
        cloned.setTitle("Copy of " + original.getTitle());
        cloned.setDescription(original.getDescription());
        cloned.setVisibility(original.getVisibility());
        cloned.setUser(currentUser);
        cloned.setLanguage(original.getLanguage());

        StudyDeck savedDeck = studyDeckRepository.save(cloned);

        List<Flashcard> originalCards = flashcardRepository.findFlashcardsByDeckId(id);
        if (originalCards != null && !originalCards.isEmpty()) {
            List<Flashcard> clonedCards = new ArrayList<>();
            for (Flashcard f : originalCards) {
                Flashcard newCard = new Flashcard();
                newCard.setQuestion(f.getQuestion());
                newCard.setAnswer(f.getAnswer());
                newCard.setPronunciationGuide(f.getPronunciationGuide());
                newCard.setExampleSentence(f.getExampleSentence());
                newCard.setDifficultyRating(f.getDifficultyRating());
                newCard.setDeck(savedDeck);
                clonedCards.add(newCard);
            }
            flashcardRepository.saveAll(clonedCards);
            savedDeck.setFlashcards(clonedCards);
        }

        return savedDeck;
    }
}