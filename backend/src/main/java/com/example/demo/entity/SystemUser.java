package com.example.demo.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "system_users")
public class SystemUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @NotBlank
    private String fullName;

    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @NotBlank
    private String password;

    @Column(nullable = false)
    private String role;

    private String nativeLanguage;

    private String learningLanguage;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "user_learning_languages",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "track_id"),
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "track_id"})
    )
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"user", "linguist", "enrolledLanguages", "learningLanguagesList"})
    private java.util.Set<LanguageTrack> enrolledLanguages = new java.util.HashSet<>();

    @OneToMany(mappedBy = "learner", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"learner"})
    private java.util.Set<LearnerLanguage> learnerLanguages = new java.util.HashSet<>();

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public SystemUser() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public SystemUser(Long id, String fullName, String email, String password, String role) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.role = role;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.updatedAt == null) {
            this.updatedAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getNativeLanguage() {
        return nativeLanguage;
    }

    public void setNativeLanguage(String nativeLanguage) {
        this.nativeLanguage = nativeLanguage;
    }

    public String getLearningLanguage() {
        return learningLanguage;
    }

    public void setLearningLanguage(String learningLanguage) {
        this.learningLanguage = learningLanguage;
    }

    public java.util.Set<LearnerLanguage> getLearnerLanguages() {
        if (this.learnerLanguages == null) {
            this.learnerLanguages = new java.util.HashSet<>();
        }
        return this.learnerLanguages;
    }

    public void setLearnerLanguages(java.util.Set<LearnerLanguage> learnerLanguages) {
        this.learnerLanguages = learnerLanguages;
    }

    public java.util.Set<LanguageTrack> getEnrolledLanguages() {
        java.util.Set<LanguageTrack> tracks = new java.util.HashSet<>();
        if (this.learnerLanguages != null && !this.learnerLanguages.isEmpty()) {
            for (LearnerLanguage ll : this.learnerLanguages) {
                if (ll.getLanguageTrack() != null) {
                    if (this.nativeLanguage == null || !this.nativeLanguage.equalsIgnoreCase(ll.getLanguageTrack().getLanguageName())) {
                        tracks.add(ll.getLanguageTrack());
                    }
                }
            }
        }
        if (this.enrolledLanguages != null) {
            for (LanguageTrack lt : this.enrolledLanguages) {
                if (lt != null && (this.nativeLanguage == null || !this.nativeLanguage.equalsIgnoreCase(lt.getLanguageName()))) {
                    tracks.add(lt);
                }
            }
        }
        return tracks;
    }

    public void setEnrolledLanguages(java.util.Set<LanguageTrack> enrolledLanguages) {
        this.enrolledLanguages = enrolledLanguages;
    }

    public java.util.Set<LanguageTrack> getLearningLanguages() {
        return getEnrolledLanguages();
    }

    public void setLearningLanguages(java.util.Set<LanguageTrack> learningLanguages) {
        setEnrolledLanguages(learningLanguages);
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
