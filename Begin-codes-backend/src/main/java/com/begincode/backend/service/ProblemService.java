package com.begincode.backend.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.begincode.backend.dto.ProblemRequest;
import com.begincode.backend.dto.TestCaseRequest;
import com.begincode.backend.entity.Problem;
import com.begincode.backend.entity.TestCase;
import com.begincode.backend.repository.ProblemRepository;
import com.begincode.backend.repository.TestCaseRepository;

@Service
public class ProblemService {

    private static final Pattern IDENT = Pattern.compile("[A-Za-z_][A-Za-z0-9_]*");
    private static final Set<String> TYPES = Set.of("int", "long", "double", "boolean", "String", "int[]");

    @Autowired
    private ProblemRepository problemRepository;

    @Autowired
    private TestCaseRepository testCaseRepository;

    @Transactional
    public void createProblem(ProblemRequest req) {
        Problem problem = new Problem();
        apply(problem, req);
        problemRepository.save(problem);
        saveTestCases(problem, req);
    }

    @Transactional
    public void updateProblem(Long id, ProblemRequest req) {
        Problem problem = problemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Problem not found"));
        apply(problem, req);
        problemRepository.save(problem);
        testCaseRepository.deleteByProblemId(id);
        saveTestCases(problem, req);
    }

    @Transactional
    public void deleteProblem(Long id) {
        if (!problemRepository.existsById(id)) {
            throw new RuntimeException("Problem not found");
        }
        testCaseRepository.deleteByProblemId(id);
        problemRepository.deleteById(id);
    }

    public List<Problem> getAllProblems() {
        return problemRepository.findAll();
    }

    public Problem getProblem(Long id) {
        return problemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Problem not found"));
    }

    public List<TestCase> getTestCases(Long problemId) {
        return testCaseRepository.findByProblemId(problemId);
    }

    private boolean isFunctionMode(ProblemRequest r) {
        return r.getFunctionName() != null && !r.getFunctionName().isBlank();
    }

    private void apply(Problem p, ProblemRequest r) {
        if (isFunctionMode(r)) {
            validateFunction(r);
            p.setFunctionName(r.getFunctionName().trim());
            p.setReturnType(r.getReturnType().trim());
            p.setParams(r.getParams() == null ? "" : r.getParams().trim());
            p.setSampleInput(null);
            p.setExpectedOutput(null);
        } else {
            if (r.getExpectedOutput() == null || r.getExpectedOutput().isBlank()) {
                throw new RuntimeException("Expected output is required");
            }
            p.setFunctionName(null);
            p.setReturnType(null);
            p.setParams(null);
            p.setSampleInput(r.getSampleInput());
            p.setExpectedOutput(r.getExpectedOutput());
        }
        p.setTitle(r.getTitle());
        p.setDescription(r.getDescription());
        p.setDifficulty(r.getDifficulty());
        p.setCategory(r.getCategory());
        p.setPoints(r.getPoints());
    }

    // names are later put into generated code, so only plain identifiers are allowed
    private void validateFunction(ProblemRequest r) {
        if (!IDENT.matcher(r.getFunctionName().trim()).matches()) {
            throw new RuntimeException("Invalid function name");
        }
        if (r.getReturnType() == null || !TYPES.contains(r.getReturnType().trim())) {
            throw new RuntimeException("Return type must be one of: int, long, double, boolean, String, int[]");
        }

        int paramCount = 0;
        if (r.getParams() != null && !r.getParams().isBlank()) {
            Set<String> seen = new HashSet<>();
            for (String part : r.getParams().split(",")) {
                String[] nt = part.trim().split(":");
                if (nt.length != 2 || !IDENT.matcher(nt[0].trim()).matches() || !TYPES.contains(nt[1].trim())) {
                    throw new RuntimeException("Invalid parameter '" + part.trim() + "'. Use name:type, e.g. a:int,b:int");
                }
                if (!seen.add(nt[0].trim())) {
                    throw new RuntimeException("Duplicate parameter name: " + nt[0].trim());
                }
                paramCount++;
            }
        }

        List<TestCaseRequest> tcs = r.getTestCases();
        if (tcs == null || tcs.isEmpty()) {
            throw new RuntimeException("Add at least one test case");
        }

        boolean anyVisible = false;
        for (int i = 0; i < tcs.size(); i++) {
            TestCaseRequest t = tcs.get(i);
            if (t.getExpectedOutput() == null || t.getExpectedOutput().isBlank()) {
                throw new RuntimeException("Test case " + (i + 1) + ": expected output is required");
            }
            String in = t.getInput() == null ? "" : t.getInput().replace("\r", "");
            if (in.endsWith("\n")) {
                in = in.substring(0, in.length() - 1);
            }
            if (paramCount > 0 && in.split("\n", -1).length != paramCount) {
                throw new RuntimeException("Test case " + (i + 1) + ": input needs " + paramCount
                        + " lines (one per parameter)");
            }
            if (!t.isHidden()) {
                anyVisible = true;
            }
        }
        if (!anyVisible) {
            throw new RuntimeException("At least one test case must be visible (not hidden)");
        }
    }

    private void saveTestCases(Problem problem, ProblemRequest r) {
        if (!isFunctionMode(r)) {
            return;
        }
        for (TestCaseRequest t : r.getTestCases()) {
            TestCase tc = new TestCase();
            tc.setProblem(problem);
            tc.setInput(t.getInput() == null ? "" : t.getInput());
            tc.setExpectedOutput(t.getExpectedOutput());
            tc.setHidden(t.isHidden());
            testCaseRepository.save(tc);
        }
    }
}