package com.begincode.backend.dto;

import lombok.Getter;
import lombok.AllArgsConstructor;

@Getter
@AllArgsConstructor
public class LoginResponse {
    
    private String token;
    private Long id;
    private String username;
    private String email;
    private int solvedProblems;
    private String role;
}
