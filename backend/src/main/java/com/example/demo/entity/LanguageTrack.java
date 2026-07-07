package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "language_tracks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LanguageTrack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long languageId;

    @Column(nullable = false)
    private String languageName;

    private String proficiencyLevel;
}