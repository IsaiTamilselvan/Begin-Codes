package com.begincode.backend.service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.begincode.backend.dto.ExecutionResult;
import com.begincode.backend.entity.Problem;
import com.begincode.backend.entity.TestCase;
import com.begincode.backend.judge.FunctionCodeGenerator;
import com.begincode.backend.judge.FunctionJudge;
import com.begincode.backend.judge.FunctionJudge.Verdict;
import com.begincode.backend.repository.TestCaseRepository;

@Service
public class JudgeService {

    @Autowired
    private CodeExecutionService codeExecutionService;

    @Autowired
    private TestCaseRepository testCaseRepository;

    public Verdict judge(Problem problem, String language, String code, boolean onlyVisible) {
        if (problem.getFunctionName() != null) {
            return judgeFunction(problem, language, code, onlyVisible);
        }
        return judgeStdin(problem, language, code);
    }

    private Verdict judgeFunction(Problem problem, String language, String code, boolean onlyVisible) {
        String lang = FunctionCodeGenerator.normalizeLanguage(language);

        List<TestCase> all = testCaseRepository.findByProblemIdOrderByIdAsc(problem.getId());
        List<TestCase> tests = onlyVisible ? all.stream().filter(t -> !t.isHidden()).toList() : all;
        if (tests.isEmpty()) {
            throw new RuntimeException("This problem has no test cases yet");
        }

        String program = FunctionCodeGenerator.buildProgram(
                problem.getFunctionName(), problem.getReturnType(), problem.getParams(), lang, code);
        String stdin = FunctionCodeGenerator.buildStdin(
                problem.getParams(), tests.stream().map(TestCase::getInput).toList());

        ExecutionResult result = codeExecutionService.run(lang, program, stdin);

        List<FunctionJudge.Case> cases = tests.stream()
                .map(t -> new FunctionJudge.Case(t.getInput(), t.getExpectedOutput(), t.isHidden()))
                .toList();

        return FunctionJudge.evaluate(lang, problem.getReturnType(), cases,
                result.getExitCode(), result.getOutput(), result.getError());
    }

    // old style problems: whole program reads stdin and prints
    private Verdict judgeStdin(Problem problem, String language, String code) {
        if (problem.getExpectedOutput() == null || problem.getExpectedOutput().isBlank()) {
            throw new RuntimeException("This problem has no test data yet");
        }

        ExecutionResult result = codeExecutionService.run(language, code, problem.getSampleInput());

        if (result.getExitCode() == 0) {
            boolean same = normalize(result.getOutput()).equals(normalize(problem.getExpectedOutput()));
            return new Verdict(same ? "Accepted" : "Wrong Answer", null);
        }
        if (result.getExitCode() == 124) {
            return new Verdict("Time Limit Exceeded", null);
        }
        String err = result.getError();
        String status = err.contains("error:") ? "Compilation Error" : "Runtime Error";
        return new Verdict(status, err.length() > 1000 ? err.substring(0, 1000) : err);
    }

    private String normalize(String s) {
        if (s == null) return "";
        return Arrays.stream(s.replace("\r\n", "\n").split("\n"))
                .map(String::stripTrailing)
                .collect(Collectors.joining("\n"))
                .strip();
    }
}