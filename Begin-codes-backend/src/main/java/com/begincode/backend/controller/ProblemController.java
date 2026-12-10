package com.begincode.backend.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.begincode.backend.dto.ProblemRequest;
import com.begincode.backend.dto.ProblemResponse;
import com.begincode.backend.entity.Problem;
import com.begincode.backend.judge.FunctionCodeGenerator;
import com.begincode.backend.service.ProblemService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/problem")
public class ProblemController {

    @Autowired
    private ProblemService problemService;

    @PostMapping("/upload")
    public String createProblem(@Valid @RequestBody ProblemRequest problem) {
        problemService.createProblem(problem);
        return "Problem Created";
    }

    @GetMapping("/getall")
    public List<ProblemResponse> getAllProblem(Authentication authentication) {
        boolean admin = isAdmin(authentication);
        return problemService.getAllProblems().stream()
                .map(p -> ProblemResponse.from(p, List.of(), admin))
                .toList();
    }

    @GetMapping("/{id}")
    public ProblemResponse getProblem(@PathVariable Long id, Authentication authentication) {
        Problem problem = problemService.getProblem(id);
        return ProblemResponse.from(problem, problemService.getTestCases(id), isAdmin(authentication));
    }

    @PutMapping("/{id}")
    public String updateProblem(@PathVariable Long id, @Valid @RequestBody ProblemRequest problem) {
        problemService.updateProblem(id, problem);
        return "Problem Updated";
    }

    @DeleteMapping("/{id}")
    public String deleteProblem(@PathVariable Long id) {
        problemService.deleteProblem(id);
        return "Problem Deleted";
    }

    @GetMapping("/{id}/template")
    public Map<String, String> getTemplates(@PathVariable Long id) {
        Problem problem = problemService.getProblem(id);
        Map<String, String> templates = new LinkedHashMap<>();
        if (problem.getFunctionName() == null) {
            return templates;
        }
        for (String lang : List.of("java", "python", "cpp", "javascript")) {
            templates.put(lang, FunctionCodeGenerator.stub(
                problem.getFunctionName(), problem.getReturnType(), problem.getParams(), lang));
        }
        return templates;
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}