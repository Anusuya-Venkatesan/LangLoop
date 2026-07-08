package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "retention_metrics")
public class RetentionMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double retentionScore;

    private Integer streak;

    @OneToOne
    @JoinColumn(name = "user_id")
    private SystemUser user;

    public RetentionMetric() {
    }

    public RetentionMetric(Long id, Double retentionScore, Integer streak, SystemUser user) {
        this.id = id;
        this.retentionScore = retentionScore;
        this.streak = streak;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getRetentionScore() {
        return retentionScore;
    }

    public void setRetentionScore(Double retentionScore) {
        this.retentionScore = retentionScore;
    }

    public Integer getStreak() {
        return streak;
    }

    public void setStreak(Integer streak) {
        this.streak = streak;
    }

    public SystemUser getUser() {
        return user;
    }

    public void setUser(SystemUser user) {
        this.user = user;
    }
}