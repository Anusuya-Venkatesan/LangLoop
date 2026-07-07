package com.example.demo.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SessionResultDto {

    private Long sessionId;
    private Integer score;
    private Double retentionScore;

}