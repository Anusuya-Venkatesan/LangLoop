// package com.example.demo.service;

// import com.example.demo.entity.Flashcard;
// import com.example.demo.entity.StudyDeck;
// import com.example.demo.repository.FlashcardRepository;
// import com.example.demo.repository.StudyDeckRepository;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.security.access.prepost.PreAuthorize;
// import org.springframework.stereotype.Service;

// import java.util.List;

// @Service
// public class FlashcardServiceImpl implements FlashcardService {

//     @Autowired
//     private FlashcardRepository flashcardRepository;

//     @Autowired
//     private StudyDeckRepository studyDeckRepository;

//     @Override
//     @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
//     public Flashcard addFlashcard(
//             Long deckId,
//             String question,
//             String answer) {

//         StudyDeck deck =
//                 studyDeckRepository
//                         .findById(deckId)
//                         .orElseThrow(() ->
//                                 new RuntimeException(
//                                         "Deck not found with id: " + deckId
//                                 )
//                         );

//         Flashcard flashcard = new Flashcard();

//         flashcard.setQuestion(question);
//         flashcard.setAnswer(answer);
//         flashcard.setDeck(deck);

//         return flashcardRepository.save(flashcard);
//     }

//     @Override
//     public List<Flashcard> getFlashcards(Long deckId) {

//         return flashcardRepository
//                 .findFlashcardsByDeckId(deckId);
//     }

//     @Override
//     @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
//     public void deleteFlashcard(Long cardId) {

//         if (!flashcardRepository.existsById(cardId)) {
//             throw new RuntimeException(
//                     "Flashcard not found with id: " + cardId
//             );
//         }

//         flashcardRepository.deleteById(cardId);
//     }
// }


package com.example.demo.service;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.StudyDeck;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.StudyDeckRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FlashcardServiceImpl implements FlashcardService {

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Override
    public Flashcard addFlashcard(
            Long deckId,
            String question,
            String answer) {

        StudyDeck deck = studyDeckRepository
                .findById(deckId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Deck not found with id: " + deckId
                        )
                );

        Flashcard flashcard = new Flashcard();

        flashcard.setQuestion(question);
        flashcard.setAnswer(answer);
        flashcard.setDeck(deck);

        return flashcardRepository.save(flashcard);
    }

    @Override
    public List<Flashcard> getFlashcards(Long deckId) {

        return flashcardRepository
                .findFlashcardsByDeckId(deckId);
    }

    @Override
    public void deleteFlashcard(Long cardId) {

        if (!flashcardRepository.existsById(cardId)) {
            throw new RuntimeException(
                    "Flashcard not found with id: " + cardId
            );
        }

        flashcardRepository.deleteById(cardId);
    }
}