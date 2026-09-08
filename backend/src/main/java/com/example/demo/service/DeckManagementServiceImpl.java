// package com.example.demo.service;

// import com.example.demo.dto.DeckRequestDto;
// import com.example.demo.entity.StudyDeck;
// import com.example.demo.repository.StudyDeckRepository;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.security.access.prepost.PreAuthorize;
// import org.springframework.stereotype.Service;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.SystemUserRepository;
// import org.springframework.security.core.Authentication;
// import org.springframework.security.core.context.SecurityContextHolder;

// import java.util.List;

// @Service
// public class DeckManagementServiceImpl implements DeckManagementService {

//     @Autowired
// private SystemUserRepository systemUserRepository;

//     @Autowired
//     private StudyDeckRepository studyDeckRepository;

//     @Override
// @PreAuthorize("hasAnyRole('ADMIN','LINGUIST')")
// public StudyDeck createDeck(DeckRequestDto dto) {

//     Authentication authentication =
//             SecurityContextHolder.getContext().getAuthentication();

//     String email = authentication.getName();

//     SystemUser user = systemUserRepository
//             .findByEmail(email)
//             .orElseThrow(() ->
//                     new RuntimeException("User not found"));

//     StudyDeck deck = new StudyDeck();

//     deck.setTitle(dto.getTitle());
//     deck.setDescription(dto.getDescription());
//     deck.setUser(user);

//     return studyDeckRepository.save(deck);
// }

//     @Override
//     public List<StudyDeck> getAllDecks() {
//         return studyDeckRepository.findAll();
//     }

//     @Override
//     public StudyDeck getDeckById(Long id) {
//         return studyDeckRepository.findById(id).orElse(null);
//     }

//     @Override
//     @PreAuthorize("hasAnyRole('ADMIN','LINGUIST')")
//     public StudyDeck updateDeck(Long id, DeckRequestDto dto) {

//         StudyDeck deck = studyDeckRepository.findById(id).orElse(null);

//         if (deck != null) {
//             deck.setTitle(dto.getTitle());
//             deck.setDescription(dto.getDescription());
//             return studyDeckRepository.save(deck);
//         }

//         return null;
//     }

//     @Override
//     @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
// public void deleteDeck(Long id) {
//     studyDeckRepository.deleteById(id);
// }
// }


package com.example.demo.service;

import com.example.demo.dto.DeckRequestDto;
import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.SystemUserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DeckManagementServiceImpl
        implements DeckManagementService {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    // =========================================================
    // CREATE
    // =========================================================

    @Override
    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
    public StudyDeck createDeck(DeckRequestDto dto) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        SystemUser user =
                systemUserRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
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
    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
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
    @PreAuthorize("hasAnyRole('ADMIN', 'LINGUIST')")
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
}