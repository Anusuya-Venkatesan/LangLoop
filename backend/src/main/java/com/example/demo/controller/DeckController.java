package com.example.demo.controller;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.entity.StudyDeck;
import com.example.demo.service.DeckManagementService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/decks")
@CrossOrigin("*")
public class DeckController {

    @Autowired
    private DeckManagementService deckManagementService;

    @PostMapping
    public ResponseEntity<StudyDeck> createDeck(
            @Valid @RequestBody DeckRequestDto dto) {

        return ResponseEntity.ok(deckManagementService.createDeck(dto));
    }

    @GetMapping
    public ResponseEntity<List<StudyDeck>> getAllDecks() {
        return ResponseEntity.ok(deckManagementService.getAllDecks());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudyDeck> getDeck(@PathVariable Long id) {
        return ResponseEntity.ok(deckManagementService.getDeckById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudyDeck> updateDeck(
            @PathVariable Long id,
            @Valid @RequestBody DeckRequestDto dto) {

        return ResponseEntity.ok(deckManagementService.updateDeck(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDeck(@PathVariable Long id) {

        deckManagementService.deleteDeck(id);

        return ResponseEntity.ok("Deck deleted successfully");
    }
}