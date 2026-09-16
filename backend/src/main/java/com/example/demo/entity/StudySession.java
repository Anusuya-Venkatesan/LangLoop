// package com.example.demo.entity;

// import jakarta.persistence.*;
// import java.time.LocalDateTime;

// @Entity
// @Table(name = "study_sessions")
// public class StudySession {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     private LocalDateTime sessionDate;

//     private LocalDateTime startTime;

//     private LocalDateTime endTime;

//     private Integer cardsReviewed = 0;

//     private Integer correctAnswers = 0;

//     private Integer incorrectAnswers = 0;

//     private Double accuracyRate = 0.0;

//     private String sessionStatus = "COMPLETED";

//     @ManyToOne
//     @JoinColumn(name = "user_id")
//     private SystemUser user;

//     @ManyToOne
//     @JoinColumn(name = "deck_id")
//     private StudyDeck deck;

//     public StudySession() {
//         this.sessionDate = LocalDateTime.now();
//         this.startTime = LocalDateTime.now();
//     }

//     public StudySession(Long id, LocalDateTime sessionDate, Integer cardsReviewed,
//                         Integer correctAnswers, SystemUser user) {
//         this.id = id;
//         this.sessionDate = sessionDate;
//         this.cardsReviewed = cardsReviewed;
//         this.correctAnswers = correctAnswers;
//         this.user = user;
//         this.startTime = sessionDate;
//     }

//     @PrePersist
//     public void prePersist() {
//         if (this.sessionDate == null) {
//             this.sessionDate = LocalDateTime.now();
//         }
//         if (this.startTime == null) {
//             this.startTime = this.sessionDate;
//         }
//         if (this.cardsReviewed == null) {
//             this.cardsReviewed = 0;
//         }
//         if (this.correctAnswers == null) {
//             this.correctAnswers = 0;
//         }
//         if (this.incorrectAnswers == null) {
//             this.incorrectAnswers = Math.max(0, this.cardsReviewed - this.correctAnswers);
//         }
//         if (this.accuracyRate == null && this.cardsReviewed > 0) {
//             this.accuracyRate = ((double) this.correctAnswers / this.cardsReviewed) * 100.0;
//         }
//     }

//     public Long getId() {
//         return id;
//     }

//     public void setId(Long id) {
//         this.id = id;
//     }

//     public LocalDateTime getSessionDate() {
//         return sessionDate;
//     }

//     public void setSessionDate(LocalDateTime sessionDate) {
//         this.sessionDate = sessionDate;
//     }

//     public LocalDateTime getStartTime() {
//         return startTime;
//     }

//     public void setStartTime(LocalDateTime startTime) {
//         this.startTime = startTime;
//     }

//     public LocalDateTime getEndTime() {
//         return endTime;
//     }

//     public void setEndTime(LocalDateTime endTime) {
//         this.endTime = endTime;
//     }

//     public Integer getCardsReviewed() {
//         return cardsReviewed;
//     }

//     public void setCardsReviewed(Integer cardsReviewed) {
//         this.cardsReviewed = cardsReviewed;
//     }

//     public Integer getTotalCardsReviewed() {
//         return cardsReviewed;
//     }

//     public void setTotalCardsReviewed(Integer totalCardsReviewed) {
//         this.cardsReviewed = totalCardsReviewed;
//     }

//     public Integer getCorrectAnswers() {
//         return correctAnswers;
//     }

//     public void setCorrectAnswers(Integer correctAnswers) {
//         this.correctAnswers = correctAnswers;
//     }

//     public Integer getScore() {
//         return correctAnswers;
//     }

//     public void setScore(Integer score) {
//         this.correctAnswers = score;
//     }

//     public Integer getIncorrectAnswers() {
//         return incorrectAnswers;
//     }

//     public void setIncorrectAnswers(Integer incorrectAnswers) {
//         this.incorrectAnswers = incorrectAnswers;
//     }

//     public Double getAccuracyRate() {
//         return accuracyRate;
//     }

//     public void setAccuracyRate(Double accuracyRate) {
//         this.accuracyRate = accuracyRate;
//     }

//     public String getSessionStatus() {
//         return sessionStatus;
//     }

//     public void setSessionStatus(String sessionStatus) {
//         this.sessionStatus = sessionStatus;
//     }

//     public SystemUser getUser() {
//         return user;
//     }

//     public void setUser(SystemUser user) {
//         this.user = user;
//     }

//     public StudyDeck getDeck() {
//         return deck;
//     }

//     public void setDeck(StudyDeck deck) {
//         this.deck = deck;
//     }
// }





package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "study_sessions")
public class StudySession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime sessionDate;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private Integer cardsReviewed = 0;

    private Integer correctAnswers = 0;

    private Integer incorrectAnswers = 0;

    private Double accuracyRate = 0.0;

    private String sessionStatus = "COMPLETED";

    @ManyToOne
    @JoinColumn(name = "user_id")
    private SystemUser user;

    @ManyToOne
    @JoinColumn(name = "deck_id")
    private StudyDeck deck;

    public StudySession() {
        this.sessionDate = LocalDateTime.now();
        this.startTime = LocalDateTime.now();
    }

    public StudySession(
            Long id,
            LocalDateTime sessionDate,
            Integer cardsReviewed,
            Integer correctAnswers,
            SystemUser user
    ) {
        this.id = id;
        this.sessionDate = sessionDate;
        this.cardsReviewed = cardsReviewed;
        this.correctAnswers = correctAnswers;
        this.user = user;
        this.startTime = sessionDate;
    }

    @PrePersist
    public void prePersist() {

        if (this.sessionDate == null) {
            this.sessionDate = LocalDateTime.now();
        }

        if (this.startTime == null) {
            this.startTime = this.sessionDate;
        }

        if (this.cardsReviewed == null) {
            this.cardsReviewed = 0;
        }

        if (this.correctAnswers == null) {
            this.correctAnswers = 0;
        }

        if (this.incorrectAnswers == null) {
            this.incorrectAnswers =
                    Math.max(0, this.cardsReviewed - this.correctAnswers);
        }

        if (this.accuracyRate == null && this.cardsReviewed > 0) {
            this.accuracyRate =
                    ((double) this.correctAnswers / this.cardsReviewed) * 100.0;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDateTime getSessionDate() {
        return sessionDate;
    }

    public void setSessionDate(LocalDateTime sessionDate) {
        this.sessionDate = sessionDate;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public Integer getCardsReviewed() {
        return cardsReviewed;
    }

    public void setCardsReviewed(Integer cardsReviewed) {
        this.cardsReviewed = cardsReviewed;
    }

    public Integer getTotalCardsReviewed() {
        return cardsReviewed;
    }

    public void setTotalCardsReviewed(Integer totalCardsReviewed) {
        this.cardsReviewed = totalCardsReviewed;
    }

    public Integer getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(Integer correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public Integer getScore() {
        return correctAnswers;
    }

    public void setScore(Integer score) {
        this.correctAnswers = score;
    }

    public Integer getIncorrectAnswers() {
        return incorrectAnswers;
    }

    public void setIncorrectAnswers(Integer incorrectAnswers) {
        this.incorrectAnswers = incorrectAnswers;
    }

    public Double getAccuracyRate() {
        return accuracyRate;
    }

    public void setAccuracyRate(Double accuracyRate) {
        this.accuracyRate = accuracyRate;
    }

    public String getSessionStatus() {
        return sessionStatus;
    }

    public void setSessionStatus(String sessionStatus) {
        this.sessionStatus = sessionStatus;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }

    public StudyDeck getDeck() {
        return deck;
    }

    public void setDeck(StudyDeck deck) {
        this.deck = deck;
    }
}