package com.begincode.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.begincode.backend.entity.Submission;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    
    List<Submission> findByUserId(Long userId);
    List<Submission> findByProblemId(Long ProblemId);
    boolean existsByUserIdAndProblemIdAndStatus(Long userId, Long problemId, String status);
} 
