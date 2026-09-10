package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.RetentionMetricRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SpacedRepetitionServiceImpl implements SpacedRepetitionService {

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private RetentionMetricRepository retentionMetricRepository;

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Override
    public List<Flashcard> getDueFlashcards(Long userId) {
        return getDueFlashcards(userId, null);
    }

    @Override
    public List<Flashcard> getDueFlashcards(Long userId, Long deckId) {
        List<Flashcard> candidateCards;
        if (deckId != null) {
            candidateCards = flashcardRepository.findFlashcardsByDeckId(deckId);
        } else {
            candidateCards = flashcardRepository.findAll();
        }

        if (userId == null) {
            return candidateCards;
        }

        Optional<SystemUser> userOpt = systemUserRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return candidateCards;
        }

        SystemUser user = userOpt.get();
        List<RetentionMetric> metrics = retentionMetricRepository.findAllByUser(user);
        Map<Long, RetentionMetric> metricMap = metrics.stream()
                .filter(m -> m.getFlashcard() != null)
                .collect(Collectors.toMap(
                        m -> m.getFlashcard().getId(),
                        m -> m,
                        (m1, m2) -> m1
                ));

        LocalDateTime now = LocalDateTime.now();
        List<Flashcard> dueCards = new ArrayList<>();
        for (Flashcard card : candidateCards) {
            RetentionMetric m = metricMap.get(card.getId());
            if (m == null) {
                // Card has never been reviewed by user -> due!
                dueCards.add(card);
            } else if (m.getNextReviewDate() == null || !m.getNextReviewDate().isAfter(now)) {
                // Next review date has arrived or passed -> due!
                dueCards.add(card);
            }
        }
        return dueCards;
    }
}
