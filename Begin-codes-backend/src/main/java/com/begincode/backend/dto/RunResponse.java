package com.begincode.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RunResponse {
    private String status;
    private String details;
}