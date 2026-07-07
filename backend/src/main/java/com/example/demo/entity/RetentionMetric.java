package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "retention_metrics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RetentionMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long metricId;

    private Double retentionScore;

    @OneToOne
    @JoinColumn(name = "session_id")
    private StudySession studySession;
}