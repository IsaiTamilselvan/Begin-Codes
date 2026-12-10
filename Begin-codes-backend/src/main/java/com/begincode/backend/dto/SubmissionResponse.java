package com.begincode.backend.dto;

import com.begincode.backend.entity.Submission;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class SubmissionResponse {
    private Long id;
    private String code;
    private String language;
    private String status;
    private Long userId;
    private String username;
    private Long problemId;
    private String problemTitle;
    private String details;

    public static SubmissionResponse from(Submission s) {
        return new SubmissionResponse(
                s.getId(), s.getCode(), s.getLanguage(), s.getStatus(),
                s.getUser().getId(), s.getUser().getUsername(),
                s.getProblem().getId(), s.getProblem().getTitle(),
                s.getDetails());
    }
}