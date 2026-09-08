package com.example.demo.controller;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.entity.StudyDeck;
import com.example.demo.service.DeckManagementService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/decks")
@CrossOrigin(origins = "*")
public class DeckController {

    @Autowired
    private DeckManagementService deckManagementService;

    @PreAuthorize("hasRole('LINGUIST')")
    @PostMapping
    public ResponseEntity<StudyDeck> createDeck(@Valid @RequestBody DeckRequestDto dto) {

        StudyDeck deck = deckManagementService.createDeck(dto);
        return new ResponseEntity<>(deck, HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<StudyDeck>> getAllDecks() {

        return ResponseEntity.ok(deckManagementService.getAllDecks());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudyDeck> getDeckById(@PathVariable Long id) {

        return ResponseEntity.ok(deckManagementService.getDeckById(id));
    }

    // @PreAuthorize("hasRole('ADMIN')")
    // @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
@PutMapping("/{id}")
    public ResponseEntity<StudyDeck> updateDeck(
            @PathVariable Long id,
            @Valid @RequestBody DeckRequestDto dto) {

        return ResponseEntity.ok(deckManagementService.updateDeck(id, dto));
    }

    // @PreAuthorize("hasRole('ADMIN')")
    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDeck(@PathVariable Long id) {

        deckManagementService.deleteDeck(id);
        return ResponseEntity.ok("Deck deleted successfully");
    }
}