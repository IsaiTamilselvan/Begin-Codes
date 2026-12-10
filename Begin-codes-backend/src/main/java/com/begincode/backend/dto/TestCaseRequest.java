package com.begincode.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TestCaseRequest {
    private String input;
    private String expectedOutput;
    private boolean hidden;
}