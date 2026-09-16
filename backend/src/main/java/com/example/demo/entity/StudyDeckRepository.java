// package com.example.demo.entity;

// import com.fasterxml.jackson.annotation.JsonManagedReference;
// import jakarta.persistence.*;
// import jakarta.validation.constraints.NotBlank;

// import java.time.LocalDateTime;
// import java.util.ArrayList;
// import java.util.List;

// @Entity
// @Table(name = "study_decks")
// public class StudyDeck {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     @NotBlank
//     @Column(nullable = false, length = 100)
//     private String title;

//     @Column(nullable = false, length = 500)
//     private String description;

//     private Integer capacity = 50;

//     private String mentorName;

//     private String visibility = "PUBLIC";

//     private LocalDateTime createdAt;

//     private LocalDateTime updatedAt;

//     @ManyToOne
//     @JoinColumn(name = "user_id", nullable = false)
//     private SystemUser user;

//     @ManyToOne
//     @JoinColumn(name = "language_id")
//     private LanguageTrack language;

//     @JsonManagedReference
//     @OneToMany(
//             mappedBy = "deck",
//             cascade = CascadeType.ALL,
//             orphanRemoval = true
//     )
//     private List<Flashcard> flashcards = new ArrayList<>();

//     public StudyDeck() {
//         this.createdAt = LocalDateTime.now();
//         this.updatedAt = LocalDateTime.now();
//     }

//     public StudyDeck(
//             Long id,
//             String title,
//             String description,
//             SystemUser user) {

//         this.id = id;
//         this.title = title;
//         this.description = description;
//         this.user = user;
//         this.createdAt = LocalDateTime.now();
//         this.updatedAt = LocalDateTime.now();
//     }

//     @PrePersist
//     public void prePersist() {
//         if (this.createdAt == null) {
//             this.createdAt = LocalDateTime.now();
//         }
//         if (this.updatedAt == null) {
//             this.updatedAt = LocalDateTime.now();
//         }
//     }

//     @PreUpdate
//     public void preUpdate() {
//         this.updatedAt = LocalDateTime.now();
//     }

//     public Long getId() {
//         return id;
//     }

//     public void setId(Long id) {
//         this.id = id;
//     }

//     public String getTitle() {
//         return title;
//     }

//     public void setTitle(String title) {
//         this.title = title;
//     }

//     public String getDescription() {
//         return description;
//     }

//     public void setDescription(String description) {
//         this.description = description;
//     }

//     public String getVisibility() {
//         return visibility;
//     }

//     public void setVisibility(String visibility) {
//         this.visibility = visibility;
//     }

//     public Boolean getIsPublic() {
//         return "PUBLIC".equalsIgnoreCase(visibility);
//     }

//     public void setIsPublic(Boolean isPublic) {
//         this.visibility = (isPublic != null && isPublic) ? "PUBLIC" : "PRIVATE";
//     }

//     public Integer getFlashcardCount() {
//         return flashcards != null ? flashcards.size() : 0;
//     }

//     public LocalDateTime getCreatedAt() {
//         return createdAt;
//     }

//     public void setCreatedAt(LocalDateTime createdAt) {
//         this.createdAt = createdAt;
//     }

//     public LocalDateTime getUpdatedAt() {
//         return updatedAt;
//     }

//     public void setUpdatedAt(LocalDateTime updatedAt) {
//         this.updatedAt = updatedAt;
//     }

//     public SystemUser getUser() {
//         return user;
//     }

//     public void setUser(SystemUser user) {
//         this.user = user;
//     }

//     public SystemUser getCreator() {
//         return user;
//     }

//     public void setCreator(SystemUser creator) {
//         this.user = creator;
//     }

//     public LanguageTrack getLanguage() {
//         return language;
//     }

//     public void setLanguage(LanguageTrack language) {
//         this.language = language;
//     }

//     public Integer getCapacity() {
//         return capacity;
//     }

//     public void setCapacity(Integer capacity) {
//         this.capacity = capacity;
//     }

//     public String getMentorName() {
//         return mentorName;
//     }

//     public void setMentorName(String mentorName) {
//         this.mentorName = mentorName;
//     }

//     public Long getOwnerId() {
//         return user != null ? user.getId() : null;
//     }

//     public LanguageTrack getLanguageTrack() {
//         return language;
//     }

//     public void setLanguageTrack(LanguageTrack languageTrack) {
//         this.language = languageTrack;
//     }

//     public List<Flashcard> getFlashcards() {
//         return flashcards;
//     }

//     public void setFlashcards(List<Flashcard> flashcards) {
//         this.flashcards = flashcards;
//     }
// }



package com.example.demo.repository;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.StudyDeck;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyDeckRepository extends JpaRepository<StudyDeck, Long> {

    // Find decks by title
    List<StudyDeck> findByTitleContainingIgnoreCase(String keyword);

    // Find all decks owned by a particular user
    List<StudyDeck> findByOwnerid(Long ownerid);

    // Find all decks belonging to a particular language track
    List<StudyDeck> findByLanguage(LanguageTrack language);
}