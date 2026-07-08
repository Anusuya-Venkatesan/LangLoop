package com.example.demo.repository;

import com.example.demo.entity.RetentionMetric;
import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RetentionMetricRepository extends JpaRepository<RetentionMetric, Long> {

    Optional<RetentionMetric> findByUser(SystemUser user);

}