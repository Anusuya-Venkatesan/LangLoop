package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ProgressResponseDto {

    private int totalDecks;
    private int totalFlashcards;
    private double averageScore;

}