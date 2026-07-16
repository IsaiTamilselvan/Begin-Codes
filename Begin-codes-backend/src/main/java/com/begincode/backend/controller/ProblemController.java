package com.begincode.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.begincode.backend.entity.Problem;
import com.begincode.backend.service.ProblemService;

@RestController
@RequestMapping("/problem")
public class ProblemController {
    
    @Autowired
    ProblemService problemService;

    @PostMapping("/upload")
    public String createProblem(@RequestBody Problem problem){
        problemService.createProblem(problem);
        return "Problem Created";
    }

    @GetMapping("/getall")
    public List<Problem> getAllProblem(){

        return problemService.getAllProblems();
    }
}
