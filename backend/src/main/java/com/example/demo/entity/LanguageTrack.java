package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "language_tracks")
public class LanguageTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String languageName;

    private String proficiencyLevel;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private SystemUser user;

    public LanguageTrack() {
    }

    public LanguageTrack(Long id, String languageName, String proficiencyLevel, SystemUser user) {
        this.id = id;
        this.languageName = languageName;
        this.proficiencyLevel = proficiencyLevel;
        this.user = user;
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

    public String getProficiencyLevel() {
        return proficiencyLevel;
    }

    public void setProficiencyLevel(String proficiencyLevel) {
        this.proficiencyLevel = proficiencyLevel;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }
}