package com.begincode.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.begincode.backend.entity.Problem;

public interface ProblemRepository extends JpaRepository<Problem, Long> {

    
} 
