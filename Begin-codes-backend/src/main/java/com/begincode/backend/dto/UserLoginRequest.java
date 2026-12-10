package com.begincode.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserLoginRequest {
    
    @NotBlank
    @Email
    private String email;
    @Size(min = 8)
    @NotBlank
    private String password;
}
