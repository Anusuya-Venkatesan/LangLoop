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

    @Autowired
    private com.example.demo.repository.LanguageTrackRepository languageTrackRepository;

    @Autowired
    private com.example.demo.repository.StudySessionRepository studySessionRepository;

    @Autowired
    private com.example.demo.repository.RetentionMetricRepository retentionMetricRepository;

    // =========================================================
    // CREATE
    // =========================================================

    @Override
    public StudyDeck createDeck(DeckRequestDto dto) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication != null ? authentication.getName() : null;

        SystemUser user = null;
        if (email != null) {
            user = systemUserRepository
                    .findByEmail(email)
                    .or(() -> systemUserRepository.findByUsername(email))
                    .orElse(null);
        }

        if (user == null) {
            user = systemUserRepository.findAll().stream().findFirst().orElse(null);
        }

        StudyDeck deck = new StudyDeck();

        deck.setTitle(dto.getTitle());
        deck.setDescription(dto.getDescription());
        deck.setUser(user);

        if (dto.getCapacity() != null) {
            deck.setCapacity(dto.getCapacity());
        }

        if (dto.getMentorName() != null) {
            deck.setMentorName(dto.getMentorName());
        }

        if (dto.getVisibility() != null) {
            deck.setVisibility(dto.getVisibility());
        } else if (dto.getIsPublic() != null) {
            deck.setIsPublic(dto.getIsPublic());
        }

        attachLanguageTrack(deck, dto);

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

        if (dto.getCapacity() != null) {
            deck.setCapacity(dto.getCapacity());
        }

        if (dto.getMentorName() != null) {
            deck.setMentorName(dto.getMentorName());
        }

        if (dto.getVisibility() != null) {
            deck.setVisibility(dto.getVisibility());
        } else if (dto.getIsPublic() != null) {
            deck.setIsPublic(dto.getIsPublic());
        }

        attachLanguageTrack(deck, dto);

        return studyDeckRepository.save(deck);
    }

    private void attachLanguageTrack(StudyDeck deck, DeckRequestDto dto) {
        if (dto.getLanguageTrackId() != null) {
            languageTrackRepository.findById(dto.getLanguageTrackId()).ifPresent(deck::setLanguage);
        } else if (dto.getLanguageTrack() != null && !dto.getLanguageTrack().trim().isEmpty()) {
            try {
                Long trackId = Long.parseLong(dto.getLanguageTrack().trim());
                languageTrackRepository.findById(trackId).ifPresent(deck::setLanguage);
            } catch (NumberFormatException e) {
                List<com.example.demo.entity.LanguageTrack> matched = languageTrackRepository.findByLanguageName(dto.getLanguageTrack().trim());
                if (!matched.isEmpty()) {
                    deck.setLanguage(matched.get(0));
                }
            }
        }
    }

    // =========================================================
    // DELETE
    // =========================================================

    @org.springframework.transaction.annotation.Transactional
    @Override
    public void deleteDeck(Long id) {

        StudyDeck deck =
                studyDeckRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new com.example.demo.exception.ResourceNotFoundException(
                                        "Deck not found with id: " + id
                                )
                        );

        // 1. Delete associated retention metrics for all cards in this deck
        List<com.example.demo.entity.RetentionMetric> metrics =
                retentionMetricRepository.findByDeckId(id);
        if (metrics != null && !metrics.isEmpty()) {
            retentionMetricRepository.deleteAll(metrics);
            retentionMetricRepository.flush();
        }

        // 2. Delete associated study sessions for this deck
        List<com.example.demo.entity.StudySession> sessions =
                studySessionRepository.findByDeckId(id);
        if (sessions != null && !sessions.isEmpty()) {
            studySessionRepository.deleteAll(sessions);
            studySessionRepository.flush();
        }

        // 3. Delete associated flashcards for this deck
        List<Flashcard> cards = flashcardRepository.findFlashcardsByDeckId(id);
        if (cards != null && !cards.isEmpty()) {
            flashcardRepository.deleteAll(cards);
            flashcardRepository.flush();
        }

        // 4. Delete the study deck itself
        studyDeckRepository.delete(deck);
        studyDeckRepository.flush();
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