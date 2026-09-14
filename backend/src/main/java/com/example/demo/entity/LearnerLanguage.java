package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "learner_languages",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_learner_track", columnNames = {"learner_id", "language_track_id"})
        }
)
public class LearnerLanguage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "learner_id", nullable = false)
    @JsonIgnoreProperties({"learnerLanguages", "enrolledLanguages", "learningLanguages", "password"})
    private SystemUser learner;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "language_track_id", nullable = false)
    @JsonIgnoreProperties({"user", "linguist"})
    private LanguageTrack languageTrack;

    private LocalDateTime enrolledAt;

    public LearnerLanguage() {
        this.enrolledAt = LocalDateTime.now();
    }

    public LearnerLanguage(SystemUser learner, LanguageTrack languageTrack) {
        this.learner = learner;
        this.languageTrack = languageTrack;
        this.enrolledAt = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.enrolledAt == null) {
            this.enrolledAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public SystemUser getLearner() {
        return learner;
    }

    public void setLearner(SystemUser learner) {
        this.learner = learner;
    }

    public LanguageTrack getLanguageTrack() {
        return languageTrack;
    }

    public void setLanguageTrack(LanguageTrack languageTrack) {
        this.languageTrack = languageTrack;
    }

    public LocalDateTime getEnrolledAt() {
        return enrolledAt;
    }

    public void setEnrolledAt(LocalDateTime enrolledAt) {
        this.enrolledAt = enrolledAt;
    }
}
