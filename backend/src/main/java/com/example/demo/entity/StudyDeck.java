// package com.example.demo.entity;

// import jakarta.persistence.*;
// import jakarta.validation.constraints.NotBlank;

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

//     @ManyToOne
//     @JoinColumn(name = "user_id", nullable = false)
//     private SystemUser user;

//     public StudyDeck() {
//     }

//     public StudyDeck(Long id, String title, String description, SystemUser user) {
//         this.id = id;
//         this.title = title;
//         this.description = description;
//         this.user = user;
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

//     public SystemUser getUser() {
//         return user;
//     }

//     public void setUser(SystemUser user) {
//         this.user = user;
//     }
// }


// package com.example.demo.entity;

// import com.fasterxml.jackson.annotation.JsonManagedReference;
// import jakarta.persistence.*;
// import jakarta.validation.constraints.NotBlank;
// import com.fasterxml.jackson.annotation.JsonBackReference;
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

//     // @ManyToOne
//     // @JoinColumn(name = "user_id", nullable = false)
//     // private SystemUser user;
//     @JsonBackReference
// @ManyToOne
// @JoinColumn(name = "deck_id")
// private StudyDeck deck;



//     @JsonManagedReference
//     @OneToMany(
//             mappedBy = "deck",
//             cascade = CascadeType.ALL,
//             orphanRemoval = true
//     )
//     private List<Flashcard> flashcards;

//     public StudyDeck() {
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

//     public SystemUser getUser() {
//         return user;
//     }

//     public void setUser(SystemUser user) {
//         this.user = user;
//     }

//     public List<Flashcard> getFlashcards() {
//         return flashcards;
//     }

//     public void setFlashcards(List<Flashcard> flashcards) {
//         this.flashcards = flashcards;
//     }
// }



package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

@Entity
@Table(name = "study_decks")
public class StudyDeck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 500)
    private String description;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private SystemUser user;

    @JsonManagedReference
    @OneToMany(
            mappedBy = "deck",
            cascade = CascadeType.ALL,
            orphanRemoval = true
            
    )
    private List<Flashcard> flashcards;

    public StudyDeck() {
    }

    public StudyDeck(
            Long id,
            String title,
            String description,
            SystemUser user) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }

    public List<Flashcard> getFlashcards() {
        return flashcards;
    }

    public void setFlashcards(List<Flashcard> flashcards) {
        this.flashcards = flashcards;
    }
}
