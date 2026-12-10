package com.begincode.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.begincode.backend.dto.LoginResponse;
import com.begincode.backend.security.JwtService;
import com.begincode.backend.dto.UserLoginRequest;
import com.begincode.backend.dto.UserRegisterRequest;
import com.begincode.backend.repository.UserRepository;
import com.begincode.backend.entity.User;
import com.begincode.backend.dto.UserResponse;


@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private  PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    public LoginResponse login(UserLoginRequest request){

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if(!passwordEncoder.matches(request.getPassword(), user.getPassword())){
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(token, user.getId(), user.getUsername(),
        user.getEmail(), user.getSolvedProblems(), user.getRole().name());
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
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        userRepository.save(user);


    }

    public List<UserResponse> getAllUsers(){
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    public UserResponse getUser(Long id){
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return UserResponse.from(user);
    }

    public void createUser(UserRegisterRequest request){

        User user = new User();

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setSolvedProblems(0);

        userRepository.save(user);
    }

    public UserResponse getByEmail(String email){
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return UserResponse.from(user);
    }

}
