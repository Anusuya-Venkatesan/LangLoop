// package com.example.demo.service;

// import com.example.demo.dto.DeckRequestDto;
// import com.example.demo.entity.StudyDeck;

// import java.util.List;

// public interface DeckManagementService {

//     StudyDeck createDeck(DeckRequestDto deckRequestDto);

//     List<StudyDeck> getAllDecks();

//     StudyDeck getDeckById(Long id);

//     StudyDeck updateDeck(Long id, DeckRequestDto deckRequestDto);

//     void deleteDeck(Long id);
// }


package com.example.demo.service;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.entity.StudyDeck;

import java.util.List;

public interface DeckManagementService {

    StudyDeck createDeck(DeckRequestDto deckRequestDto);

    List<StudyDeck> getAllDecks();

    StudyDeck getDeckById(Long id);

    StudyDeck updateDeck(
            Long id,
            DeckRequestDto deckRequestDto
    );

    void deleteDeck(Long id);
}