package com.begincode.backend.judge;

import java.util.ArrayList;
import java.util.List;

public final class FunctionCodeGenerator {

    public static final String MARK = "@@BC@@";
    
    public record Param(String name, String type) {}

    private FunctionCodeGenerator() {}

    public static List<Param> parseParams(String params) {
        List<Param> list = new ArrayList<>();
        if (params == null || params.isBlank()) {
            return list;
        }
        for (String part : params.split(",")) {
            String[] nt = part.trim().split(":");
            list.add(new Param(nt[0].trim(), nt[1].trim()));
        }
        return list;
    }

    public static String normalizeLanguage(String language) {
        String l = language == null ? "" : language.trim().toLowerCase();
        if (l.equals("c++")) {
            l = "cpp";
        }
        if (!(l.equals("java") || l.equals("python") || l.equals("cpp") || l.equals("javascript"))) {
            throw new RuntimeException("Function-style problems support: java, python, cpp, javascript");
        }
        return l;
    }

    // ---------------------------------------------------------------- stdin

    public static String buildStdin(String params, List<String> inputs) {
        int n = parseParams(params).size();
        StringBuilder sb = new StringBuilder();
        sb.append(inputs.size()).append("\n");
        for (String in : inputs) {
            if (n == 0) {
                continue;
            }
            String s = in == null ? "" : in.replace("\r", "");
            if (s.endsWith("\n")) {
                s = s.substring(0, s.length() - 1);
            }
            sb.append(s).append("\n");
        }
        return sb.toString();
    }

    // ---------------------------------------------------------------- stubs

    public static String stub(String functionName, String returnType, String params, String language) {
        String lang = normalizeLanguage(language);
        List<Param> ps = parseParams(params);
        StringBuilder sb = new StringBuilder();

        switch (lang) {
            case "java" -> {
                sb.append("class Solution {\n");
                sb.append("    public ").append(returnType).append(" ").append(functionName).append("(");
                for (int i = 0; i < ps.size(); i++) {
                    if (i > 0) sb.append(", ");
                    sb.append(ps.get(i).type()).append(" ").append(ps.get(i).name());
                }
                sb.append(") {\n        // write your code here\n        \n    }\n}\n");
            }
            case "python" -> {
                boolean usesList = returnType.equals("int[]") || ps.stream().anyMatch(p -> p.type().equals("int[]"));
                if (usesList) {
                    sb.append("from typing import List\n\n");
                }
                sb.append("def ").append(functionName).append("(");
                for (int i = 0; i < ps.size(); i++) {
                    if (i > 0) sb.append(", ");
                    sb.append(ps.get(i).name()).append(": ").append(pyType(ps.get(i).type()));
                }
                sb.append(") -> ").append(pyType(returnType)).append(":\n");
                sb.append("    # write your code here\n    pass\n");
            }
            case "cpp" -> {
                sb.append("#include <bits/stdc++.h>\nusing namespace std;\n\n");
                sb.append(cppType(returnType)).append(" ").append(functionName).append("(");
                for (int i = 0; i < ps.size(); i++) {
                    if (i > 0) sb.append(", ");
                    sb.append(cppType(ps.get(i).type())).append(" ").append(ps.get(i).name());
                }
                sb.append(") {\n    // write your code here\n    \n}\n");
            }
            default -> {
                sb.append("/**\n");
                for (Param p : ps) {
                    sb.append(" * @param {").append(jsDocType(p.type())).append("} ").append(p.name()).append("\n");
                }
                sb.append(" * @return {").append(jsDocType(returnType)).append("}\n */\n");
                sb.append("function ").append(functionName).append("(");
                for (int i = 0; i < ps.size(); i++) {
                    if (i > 0) sb.append(", ");
                    sb.append(ps.get(i).name());
                }
                sb.append(") {\n    // write your code here\n    \n}\n");
            }
        }
        return sb.toString();
    }

    private static String pyType(String t) {
        return switch (t) {
            case "int", "long" -> "int";
            case "double" -> "float";
            case "boolean" -> "bool";
            case "String" -> "str";
            default -> "List[int]";
        };
    }

    private static String cppType(String t) {
        return switch (t) {
            case "int" -> "int";
            case "long" -> "long long";
            case "double" -> "double";
            case "boolean" -> "bool";
            case "String" -> "string";
            default -> "vector<int>";
        };
    }

    private static String jsDocType(String t) {
        return switch (t) {
            case "int", "long", "double" -> "number";
            case "boolean" -> "boolean";
            case "String" -> "string";
            default -> "number[]";
        };
    }

    // ---------------------------------------------------------------- full program

    public static String buildProgram(String functionName, String returnType, String params,
                                      String language, String userCode) {
        String lang = normalizeLanguage(language);
        List<Param> ps = parseParams(params);
        String code = userCode == null ? "" : userCode;

        return switch (lang) {
            case "java" -> javaProgram(functionName, returnType, ps, code);
            case "python" -> pythonProgram(functionName, returnType, ps, code);
            case "cpp" -> cppProgram(functionName, returnType, ps, code);
            default -> jsProgram(functionName, returnType, ps, code);
        };
    }

    // ---- Java

    private static String javaProgram(String fn, String ret, List<Param> ps, String code) {
        StringBuilder sb = new StringBuilder();
        sb.append(code).append("\n\n");
        sb.append("""
                public class Main {
                    static String __rl(java.io.BufferedReader b) throws Exception {
                        String s = b.readLine();
                        return s == null ? "" : s;
                    }
                    static int[] __toIntArray(String s) {
                        s = s.trim();
                        if (s.isEmpty()) return new int[0];
                        String[] p = s.split("\\\\s+");
                        int[] r = new int[p.length];
                        for (int i = 0; i < p.length; i++) r[i] = Integer.parseInt(p[i]);
                        return r;
                    }
                    static String __join(int[] a) {
                        StringBuilder sb = new StringBuilder();
                        for (int i = 0; i < a.length; i++) {
                            if (i > 0) sb.append(" ");
                            sb.append(a[i]);
                        }
                        return sb.toString();
                    }
                    public static void main(String[] args) throws Exception {
                        java.io.BufferedReader __br = new java.io.BufferedReader(new java.io.InputStreamReader(System.in));
                        int __t = Integer.parseInt(__rl(__br).trim());
                        StringBuilder __out = new StringBuilder();
                        for (int __i = 0; __i < __t; __i++) {
                """);
        StringBuilder call = new StringBuilder();
        for (int i = 0; i < ps.size(); i++) {
            Param p = ps.get(i);
            String read = "__rl(__br)";
            String expr = switch (p.type()) {
                case "int" -> "Integer.parseInt(" + read + ".trim())";
                case "long" -> "Long.parseLong(" + read + ".trim())";
                case "double" -> "Double.parseDouble(" + read + ".trim())";
                case "boolean" -> read + ".trim().equals(\"true\")";
                case "String" -> read;
                default -> "__toIntArray(" + read + ")";
            };
            sb.append("            ").append(p.type()).append(" __a").append(i).append(" = ").append(expr).append(";\n");
            if (i > 0) call.append(", ");
            call.append("__a").append(i);
        }
        sb.append("            ").append(ret).append(" __r = new Solution().").append(fn)
                .append("(").append(call).append(");\n");
        String print = switch (ret) {
            case "boolean" -> "__r ? \"true\" : \"false\"";
            case "int[]" -> "__join(__r)";
            default -> "__r";
        };
        sb.append("            __out.append(").append(print).append(").append(\"\\n\");\n");
        sb.append("""
                        }
                        System.out.print(__out);
                    }
                }
                """);
        return sb.toString();
    }

    // ---- Python

    private static String pythonProgram(String fn, String ret, List<Param> ps, String code) {
        StringBuilder sb = new StringBuilder();
        sb.append("from typing import List\nimport sys\n\n");
        sb.append(code).append("\n\n");
        sb.append("""
                __lines = sys.stdin.read().split("\\n")
                __pos = 0

                def __next():
                    global __pos
                    v = __lines[__pos] if __pos < len(__lines) else ""
                    __pos += 1
                    return v.rstrip("\\r")

                __t = int(__next())
                __out = []
                for __i in range(__t):
                """);
        StringBuilder call = new StringBuilder();
        for (int i = 0; i < ps.size(); i++) {
            Param p = ps.get(i);
            String expr = switch (p.type()) {
                case "int", "long" -> "int(__next().strip())";
                case "double" -> "float(__next().strip())";
                case "boolean" -> "__next().strip() == \"true\"";
                case "String" -> "__next()";
                default -> "[int(x) for x in __next().split()]";
            };
            sb.append("    __a").append(i).append(" = ").append(expr).append("\n");
            if (i > 0) call.append(", ");
            call.append("__a").append(i);
        }
        sb.append("    __r = ").append(fn).append("(").append(call).append(")\n");
        String print = switch (ret) {
            case "boolean" -> "\"true\" if __r else \"false\"";
            case "int[]" -> "\" \".join(str(x) for x in __r)";
            default -> "str(__r)";
        };
        sb.append("    __out.append(").append(print).append(")\n");
        sb.append("print(\"\\n\".join(__out))\n");
        return sb.toString();
    }

    // ---- C++

    private static String cppProgram(String fn, String ret, List<Param> ps, String code) {
        StringBuilder sb = new StringBuilder();
        sb.append("#include <bits/stdc++.h>\nusing namespace std;\n\n");
        sb.append(code).append("\n\n");
        sb.append("""
                static string __rd() {
                    string s;
                    getline(cin, s);
                    if (!s.empty() && s.back() == '\\r') s.pop_back();
                    return s;
                }
                static vector<int> __toVec(const string& line) {
                    istringstream iss(line);
                    vector<int> v;
                    int x;
                    while (iss >> x) v.push_back(x);
                    return v;
                }
                static string __join(const vector<int>& v) {
                    string s;
                    for (size_t i = 0; i < v.size(); i++) {
                        if (i > 0) s += " ";
                        s += to_string(v[i]);
                    }
                    return s;
                }
                int main() {
                    int __t = stoi(__rd());
                    while (__t--) {
                """);
        StringBuilder call = new StringBuilder();
        for (int i = 0; i < ps.size(); i++) {
            Param p = ps.get(i);
            String expr = switch (p.type()) {
                case "int" -> "stoi(__rd())";
                case "long" -> "stoll(__rd())";
                case "double" -> "stod(__rd())";
                case "boolean" -> "(__rd() == \"true\")";
                case "String" -> "__rd()";
                default -> "__toVec(__rd())";
            };
            sb.append("        ").append(cppType(p.type())).append(" __a").append(i).append(" = ").append(expr).append(";\n");
            if (i > 0) call.append(", ");
            call.append("__a").append(i);
        }
        sb.append("        ").append(cppType(ret)).append(" __r = ").append(fn).append("(").append(call).append(");\n");
        String print = switch (ret) {
            case "boolean" -> "(__r ? \"true\" : \"false\")";
            case "int[]" -> "__join(__r)";
            case "double" -> "setprecision(12) << __r";
            default -> "__r";
        };
        sb.append("        cout << ").append(print).append(" << \"\\n\";\n");
        sb.append("""
                    }
                    return 0;
                }
                """);
        return sb.toString();
    }

    // ---- JavaScript

    private static String jsProgram(String fn, String ret, List<Param> ps, String code) {
        StringBuilder sb = new StringBuilder();
        sb.append(code).append("\n\n");
        sb.append("""
                (function () {
                    const __lines = require('fs').readFileSync(0, 'utf8').split('\\n');
                    let __pos = 0;
                    const __next = () => {
                        const v = __pos < __lines.length ? __lines[__pos] : '';
                        __pos++;
                        return v.replace(/\\r$/, '');
                    };
                    const __t = parseInt(__next().trim(), 10);
                    const __out = [];
                    for (let __i = 0; __i < __t; __i++) {
                """);
        StringBuilder call = new StringBuilder();
        for (int i = 0; i < ps.size(); i++) {
            Param p = ps.get(i);
            String expr = switch (p.type()) {
                case "int", "long", "double" -> "Number(__next().trim())";
                case "boolean" -> "__next().trim() === 'true'";
                case "String" -> "__next()";
                default -> "__next().split(/\\s+/).filter(x => x !== '').map(Number)";
            };
            sb.append("        const __a").append(i).append(" = ").append(expr).append(";\n");
            if (i > 0) call.append(", ");
            call.append("__a").append(i);
        }
        sb.append("        const __r = ").append(fn).append("(").append(call).append(");\n");
        String print = switch (ret) {
            case "boolean" -> "__r ? 'true' : 'false'";
            case "int[]" -> "__r.join(' ')";
            default -> "String(__r)";
        };
        sb.append("        __out.push(").append(print).append(");\n");
        sb.append("""
                    }
                    console.log(__out.join('\\n'));
                })();
                """);
        return sb.toString();
    }
}