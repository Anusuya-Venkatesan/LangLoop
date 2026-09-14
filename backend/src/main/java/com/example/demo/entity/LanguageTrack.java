package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "language_tracks")
public class LanguageTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String languageName;

    private String proficiencyLevel;

    private String isoCode;

    @Column(length = 1000)
    private String description;

    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"enrolledLanguages", "learningLanguages", "learningLanguagesList", "password"})
    private SystemUser user;

    public LanguageTrack() {
        this.createdAt = LocalDateTime.now();
    }

    public LanguageTrack(Long id, String languageName, String proficiencyLevel, SystemUser user) {
        this.id = id;
        this.languageName = languageName;
        this.proficiencyLevel = proficiencyLevel;
        this.user = user;
        this.createdAt = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLanguageName() {
        return languageName;
    }

    public void setLanguageName(String languageName) {
        this.languageName = languageName;
    }

    public String getName() {
        return languageName;
    }

    public void setName(String name) {
        this.languageName = name;
    }

    public String getProficiencyLevel() {
        return proficiencyLevel;
    }

    public void setProficiencyLevel(String proficiencyLevel) {
        this.proficiencyLevel = proficiencyLevel;
    }

    public String getDifficultyLevel() {
        return proficiencyLevel;
    }

    public void setDifficultyLevel(String difficultyLevel) {
        this.proficiencyLevel = difficultyLevel;
    }

    public String getIsoCode() {
        return isoCode;
    }

    public void setIsoCode(String isoCode) {
        this.isoCode = isoCode;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }

    public SystemUser getLinguist() {
        return user;
    }

    public void setLinguist(SystemUser linguist) {
        this.user = linguist;
    }
}