package com.example.demo.service;

import com.example.demo.dto.FlashcardRequestDto;
import com.example.demo.dto.FlashcardResponseDto;

import java.util.List;

public interface FlashcardService {

    FlashcardResponseDto createFlashcard(Long deckId,
                                         FlashcardRequestDto dto);

    List<FlashcardResponseDto> getCardsByDeck(Long deckId);

}