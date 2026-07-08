package com.example.demo.repository;

import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyDeckRepository extends JpaRepository<StudyDeck, Long> {

    List<StudyDeck> findByUser(SystemUser user);

    List<StudyDeck> findByTitleContainingIgnoreCase(String title);
}