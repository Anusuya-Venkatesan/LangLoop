package com.example.demo.service;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.dto.DeckResponseDto;
import com.example.demo.entity.StudyDeck;
import com.example.demo.repository.StudyDeckRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DeckManagementServiceImpl implements DeckManagementService {

    @Autowired
    private StudyDeckRepository deckRepository;

    @Override
    public List<DeckResponseDto> getAllDecks() {
        return deckRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public DeckResponseDto getDeckById(Long id) {
        StudyDeck deck = deckRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Deck not found"));

        return mapToDto(deck);
    }

    @Override
    public DeckResponseDto createDeck(DeckRequestDto dto) {

        StudyDeck deck = new StudyDeck();

        deck.setDeckName(dto.getDeckName());
        deck.setDescription(dto.getDescription());

        StudyDeck saved = deckRepository.save(deck);

        return mapToDto(saved);
    }

    @Override
    public DeckResponseDto updateDeck(Long id, DeckRequestDto dto) {

        StudyDeck deck = deckRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Deck not found"));

        deck.setDeckName(dto.getDeckName());
        deck.setDescription(dto.getDescription());

        return mapToDto(deckRepository.save(deck));
    }

    @Override
    public void deleteDeck(Long id) {

        if (!deckRepository.existsById(id)) {
            throw new RuntimeException("Deck not found");
        }

        deckRepository.deleteById(id);
    }

    private DeckResponseDto mapToDto(StudyDeck deck) {

        DeckResponseDto dto = new DeckResponseDto();

        dto.setDeckId(deck.getDeckId());
        dto.setDeckName(deck.getDeckName());
        dto.setDescription(deck.getDescription());

        return dto;
    }

}