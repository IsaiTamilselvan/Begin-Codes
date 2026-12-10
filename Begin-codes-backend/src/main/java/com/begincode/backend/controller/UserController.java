package com.begincode.backend.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import com.begincode.backend.dto.UserLoginRequest;
import com.begincode.backend.dto.UserRegisterRequest;
import com.begincode.backend.dto.UserResponse;
import com.begincode.backend.service.UserService;
import com.begincode.backend.dto.LoginResponse;

@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @Autowired
    private UserService userService;

    @GetMapping
    public List<UserResponse> getAllUsers(){
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public UserResponse getUser(@PathVariable Long id){
        return userService.getUser(id);
    }

    @PostMapping
    public String createUser(@RequestBody UserRegisterRequest user){
        userService.createUser(user);
        return "User Created";
    }

    @PostMapping("/register")
    public String register(@RequestBody UserRegisterRequest request){
        userService.register(request);

        return "User Registered Successfully";
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody UserLoginRequest request){
        return userService.login(request);
    }

    @GetMapping("/me")
    public UserResponse getMe(Authentication authentication){
        return userService.getByEmail(authentication.getName());
    }
}
