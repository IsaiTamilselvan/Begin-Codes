package com.begincode.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SubmissionRequest {
    
    @NotNull
    private Long problemId;
    @NotBlank
    private String code;
    @NotBlank
    private String language;

}
