package com.begincode.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.begincode.backend.dto.UserLoginRequest;
import com.begincode.backend.dto.UserRegisterRequest;
import com.begincode.backend.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public String register(@RequestBody UserRegisterRequest request){
        userService.register(request);

        return "User Registered Successfully";
    }

    @PostMapping("/login")
    public String login(@RequestBody UserLoginRequest request){
        
        return userService.login(request);
    }


}
