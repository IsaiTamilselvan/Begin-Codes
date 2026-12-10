package com.begincode.backend.dto;

import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@Getter
@Setter
public class ProblemRequest {

    @NotBlank
    private String title;
    @NotBlank
    private String description;
    @NotBlank
    private String difficulty;
    @NotBlank
    private String category;
    @Min(0)
    private int points;

    private String sampleInput;
    private String expectedOutput;

    private String functionName;
    private String returnType;
    private String params;
    private List<TestCaseRequest> testCases;
}