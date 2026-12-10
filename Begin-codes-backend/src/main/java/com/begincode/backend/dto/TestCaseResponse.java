package com.begincode.backend.dto;

import com.begincode.backend.entity.TestCase;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TestCaseResponse {
    private Long id;
    private String input;
    private String expectedOutput;
    private boolean hidden;

    public static TestCaseResponse from(TestCase t) {
        return new TestCaseResponse(t.getId(), t.getInput(), t.getExpectedOutput(), t.isHidden());
    }
}