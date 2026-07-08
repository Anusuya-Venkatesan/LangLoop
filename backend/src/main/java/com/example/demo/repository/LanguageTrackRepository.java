package com.example.demo.repository;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LanguageTrackRepository extends JpaRepository<LanguageTrack, Long> {

    List<LanguageTrack> findByUser(SystemUser user);

}