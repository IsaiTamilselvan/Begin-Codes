package com.begincode.backend.dto;

import com.begincode.backend.entity.User;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private int solvedProblems;
    private String role;

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(),
                user.getSolvedProblems(), user.getRole().name());
    }
}