package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "retention_metric")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetentionMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Builder.Default
    @Column
    private Double easeFactor = 2.5;

    @Column
    private Integer intervalDays;

    @Column
    private Integer reviewCount;

    @Column
    private LocalDateTime nextReviewDate;

    @Column
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column
    private MasteryLevel masteryLevel;
}
