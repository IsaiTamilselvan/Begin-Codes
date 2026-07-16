package com.begincode.backend.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.begincode.backend.dto.UserLoginRequest;
import com.begincode.backend.dto.UserRegisterRequest;
import com.begincode.backend.repository.UserRepository;
import com.begincode.backend.entity.User;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;

    public String login(UserLoginRequest request){
        
        Optional<User> optionalUser = userRepository.findByEmail(request.getEmail());

        if (optionalUser.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        User user = optionalUser.get();

        if(!user.getPassword().equals(request.getPassword())){
            throw new RuntimeException("Invalid Password");
        }

        return "Login Successful";
    }



    public void register(UserRegisterRequest request){
        User user = new User();

        if(userRepository.existsByUsername(request.getUsername())){
            throw new RuntimeException("Username already exists");
        }

        if(userRepository.existsByEmail(request.getEmail())){
            throw new RuntimeException("Email already exists");
        }

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());

        userRepository.save(user);


    }


}
