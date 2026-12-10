package com.begincode.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.begincode.backend.entity.TestCase;

public interface TestCaseRepository extends JpaRepository<TestCase, Long> {

    List<TestCase> findByProblemId(Long problemId);
    List<TestCase> findByProblemIdOrderByIdAsc(Long problemId);
    
    void deleteByProblemId(Long problemId);
}