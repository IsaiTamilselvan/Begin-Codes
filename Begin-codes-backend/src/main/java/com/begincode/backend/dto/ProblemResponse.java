package com.begincode.backend.dto;

import java.util.List;

import com.begincode.backend.entity.Problem;
import com.begincode.backend.entity.TestCase;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ProblemResponse {
    private Long id;
    private String title;
    private String description;
    private String difficulty;
    private String category;
    private int points;
    private String sampleInput;
    private String expectedOutput;
    private String functionName;
    private String returnType;
    private String params;
    private List<TestCaseResponse> testCases;

    public static ProblemResponse from(Problem p, List<TestCase> testCases, boolean admin) {
        List<TestCaseResponse> tcs = testCases.stream()
                .filter(t -> admin || !t.isHidden())
                .map(TestCaseResponse::from)
                .toList();

        return new ProblemResponse(p.getId(), p.getTitle(), p.getDescription(),
                p.getDifficulty(), p.getCategory(), p.getPoints(),
                p.getSampleInput(),
                admin ? p.getExpectedOutput() : null,
                p.getFunctionName(), p.getReturnType(), p.getParams(),
                tcs);
    }
}