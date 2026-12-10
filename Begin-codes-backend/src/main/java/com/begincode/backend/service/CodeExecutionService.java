package com.begincode.backend.service;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.begincode.backend.dto.ExecutionResult;

@Service
public class CodeExecutionService {

    private static final Map<String, String> COMPILERS = Map.of(
            "java", "openjdk-25",
            "python", "python-3.14",
            "cpp", "g++-15",
            "c++", "g++-15",
            "c", "gcc-15",
            "javascript", "nodejs-24");

    private final RestClient restClient = RestClient.create();

    @Value("${judge.api-url}")
    private String apiUrl;

    @Value("${judge.api-key}")
    private String apiKey;

    public ExecutionResult run(String language, String code, String input) {

        String compiler = COMPILERS.get(language.toLowerCase());
        if (compiler == null) {
            throw new RuntimeException("Unsupported language: " + language);
        }

        Map<String, Object> body = Map.of(
                "compiler", compiler,
                "code", code,
                "input", input == null ? "" : input,
                "time_limit",5);

        try {
            Map<?, ?> res = restClient.post()
                    .uri(apiUrl)
                    .header("Authorization", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            String output = res.get("output") == null ? "" : res.get("output").toString();
            String error = res.get("error") == null ? "" : res.get("error").toString();
            int exitCode = res.get("exit_code") instanceof Number n ? n.intValue() : -1;

            return new ExecutionResult(output, error, exitCode);

        } catch (RestClientException e) {
            System.out.println("Judge API error: " + e.getMessage());
            throw new RuntimeException("Code execution failed: " + e.getMessage());
        }
    }
}