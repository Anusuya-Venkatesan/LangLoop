package com.example.demo.repository;

import com.example.demo.entity.LanguageTrack;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LanguageTrackRepository extends JpaRepository<LanguageTrack, Long> {

    Optional<LanguageTrack> findByLanguageName(String languageName);

}