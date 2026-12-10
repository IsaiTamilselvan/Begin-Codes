package com.begincode.backend.judge;

import java.util.ArrayList;
import java.util.List;

public final class FunctionJudge {

    public record Case(String input, String expected, boolean hidden) {}

    public record Verdict(String status, String details) {}

    private FunctionJudge() {}

    public static Verdict evaluate(String language, String returnType, List<Case> cases,
                                   int exitCode, String output, String error) {
        String err = error == null ? "" : error;

        if (exitCode == 124) {
            return new Verdict("Time Limit Exceeded", "Your code took too long to run.");
        }
        if (exitCode != 0) {
            boolean compiled = language.equals("java") || language.equals("cpp");
            String status = compiled && err.contains("error:") ? "Compilation Error" : "Runtime Error";
            return new Verdict(status, truncate(err, 1000));
        }

        // only lines carrying the marker are results, anything else is the user's own printing
        List<String> results = new ArrayList<>();
        String out = output == null ? "" : output.replace("\r\n", "\n");
        for (String line : out.split("\n")) {
            int idx = line.indexOf(FunctionCodeGenerator.MARK);
            if (idx >= 0) {
                results.add(line.substring(idx + FunctionCodeGenerator.MARK.length()));
            }
        }

        int passed = 0;
        int firstFail = -1;
        String firstGot = null;
        for (int i = 0; i < cases.size(); i++) {
            String got = i < results.size() ? results.get(i) : null;
            boolean ok = got != null && matches(returnType, got, cases.get(i).expected());
            if (ok) {
                passed++;
            } else if (firstFail < 0) {
                firstFail = i;
                firstGot = got;
            }
        }

        if (firstFail < 0) {
            return new Verdict("Accepted", null);
        }

        StringBuilder d = new StringBuilder();
        d.append("Passed ").append(passed).append("/").append(cases.size()).append(" test cases.\n");
        Case c = cases.get(firstFail);
        if (c.hidden()) {
            d.append("Failed on a hidden test case.");
        } else {
            d.append("Test case ").append(firstFail + 1).append(" failed\n");
            d.append("Input:\n").append(c.input() == null ? "" : c.input().strip()).append("\n");
            d.append("Expected: ").append(truncate(c.expected(), 300)).append("\n");
            d.append("Got: ").append(firstGot == null ? "(no output)" : truncate(firstGot, 300));
        }
        return new Verdict("Wrong Answer", d.toString());
    }

    static boolean matches(String type, String got, String expected) {
        if (type.equals("double")) {
            try {
                double a = Double.parseDouble(got.trim());
                double b = Double.parseDouble(expected.trim());
                return Math.abs(a - b) <= 1e-6 * Math.max(1.0, Math.abs(b));
            } catch (NumberFormatException e) {
                return false;
            }
        }
        if (type.equals("String")) {
            return got.stripTrailing().equals(expected.stripTrailing());
        }
        if (type.equals("boolean")) {
            return got.trim().equalsIgnoreCase(expected.trim());
        }
        return norm(got).equals(norm(expected));
    }

    private static String norm(String s) {
        return s.trim().replaceAll("\\s+", " ");
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) : s;
    }
}