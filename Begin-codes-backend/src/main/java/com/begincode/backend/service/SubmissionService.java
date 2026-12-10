package com.begincode.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.begincode.backend.dto.RunResponse;
import com.begincode.backend.dto.SubmissionRequest;
import com.begincode.backend.dto.SubmissionResponse;
import com.begincode.backend.entity.Problem;
import com.begincode.backend.entity.Submission;
import com.begincode.backend.entity.User;
import com.begincode.backend.judge.FunctionJudge.Verdict;
import com.begincode.backend.repository.ProblemRepository;
import com.begincode.backend.repository.SubmissionRepository;
import com.begincode.backend.repository.UserRepository;

@Service
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProblemRepository problemRepository;

    @Autowired
    private JudgeService judgeService;

    public SubmissionResponse submitCode(SubmissionRequest request, String email){

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Problem problem = problemRepository.findById(request.getProblemId())
            .orElseThrow(() -> new RuntimeException("Problem not found"));

        // all test cases (hidden ones too)
        Verdict verdict = judgeService.judge(problem, request.getLanguage(), request.getCode(), false);

        boolean alreadySolved = submissionRepository
            .existsByUserIdAndProblemIdAndStatus(user.getId(), problem.getId(), "Accepted");

        Submission submission = new Submission();
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setCode(request.getCode());
        submission.setLanguage(request.getLanguage());
        submission.setStatus(verdict.status());
        submission.setDetails(verdict.details());
        submissionRepository.save(submission);

        if ("Accepted".equals(verdict.status()) && !alreadySolved) {
            user.setSolvedProblems(user.getSolvedProblems() + 1);
            userRepository.save(user);
        }

        return SubmissionResponse.from(submission);
    }

    public RunResponse runCode(SubmissionRequest request){

        Problem problem = problemRepository.findById(request.getProblemId())
            .orElseThrow(() -> new RuntimeException("Problem not found"));

        Verdict verdict = judgeService.judge(problem, request.getLanguage(), request.getCode(), true);
        return new RunResponse(verdict.status(), verdict.details());
    }

    public List<SubmissionResponse> getAllSubmissions(){
        return submissionRepository.findAll().stream().map(SubmissionResponse::from).toList();
    }

    public List<SubmissionResponse> getSubmissionByUser(Long userId){
        return submissionRepository.findByUserId(userId).stream().map(SubmissionResponse::from).toList();
    }

    public List<SubmissionResponse> getSubmissionByProblem(Long problemId){
        return submissionRepository.findByProblemId(problemId).stream().map(SubmissionResponse::from).toList();
    }

    public List<SubmissionResponse> getMySubmissions(String email){
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return getSubmissionByUser(user.getId());
    }
}