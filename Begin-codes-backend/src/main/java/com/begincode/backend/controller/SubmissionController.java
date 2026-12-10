package com.begincode.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.begincode.backend.dto.RunResponse;
import com.begincode.backend.dto.SubmissionRequest;
import com.begincode.backend.dto.SubmissionResponse;
import com.begincode.backend.service.SubmissionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/submission")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    @PostMapping("/submission")
    public SubmissionResponse submitCode(@Valid @RequestBody SubmissionRequest request,
                                     Authentication authentication) {
        return submissionService.submitCode(request, authentication.getName());
    }

    @PostMapping("/run")
    public RunResponse runCode(@Valid @RequestBody SubmissionRequest request) {
        return submissionService.runCode(request);
    }

    @GetMapping("/submission")
    public List<SubmissionResponse> getAllSubmissions(){
        return submissionService.getAllSubmissions();
    }

    @GetMapping("/me")
    public List<SubmissionResponse> getMySubmissions(Authentication authentication){
        return submissionService.getMySubmissions(authentication.getName());
    }

    @GetMapping("/user/{id}")
    public List<SubmissionResponse> getSubmissionsByUser(@PathVariable Long id){
        return submissionService.getSubmissionByUser(id);
    }

    @GetMapping("/problem/{id}")
    public List<SubmissionResponse> getSubmissionsByProblem(@PathVariable Long id){
        return submissionService.getSubmissionByProblem(id);
    }
}