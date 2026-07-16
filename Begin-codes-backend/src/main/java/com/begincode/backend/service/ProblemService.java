package com.begincode.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.begincode.backend.entity.Problem;
import com.begincode.backend.repository.ProblemRepository;

@Service
public class ProblemService {
    
    @Autowired
    private ProblemRepository problemRepository;

    public void createProblem(Problem problem){
        problemRepository.save(problem);
    }

    public List<Problem> getAllProblems(){

        return problemRepository.findAll();
    }

}
