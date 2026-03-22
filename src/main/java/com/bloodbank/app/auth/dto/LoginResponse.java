package com.bloodbank.app.auth.dto;

import com.bloodbank.app.enums.Role;

public class LoginResponse {

    private String token;
    private String userId;
    private String name;
    private String email;
    private Role role;

    // Constructors
    public LoginResponse() {}

    public LoginResponse(String token, String userId, String name, String email, Role role) {
        this.token = token;
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.role = role;
    }

    // Getters
    public String getToken() { return token; }
    public String getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public Role getRole() { return role; }

    // Setters
    public void setToken(String token) { this.token = token; }
    public void setUserId(String userId) { this.userId = userId; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setRole(Role role) { this.role = role; }

    // Builder
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String token;
        private String userId;
        private String name;
        private String email;
        private Role role;

        public Builder token(String token) { this.token = token; return this; }
        public Builder userId(String userId) { this.userId = userId; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder role(Role role) { this.role = role; return this; }

        public LoginResponse build() {
            return new LoginResponse(token, userId, name, email, role);
        }
    }
}