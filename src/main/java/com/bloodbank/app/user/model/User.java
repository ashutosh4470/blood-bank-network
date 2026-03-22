package com.bloodbank.app.user.model;

import com.bloodbank.app.enums.Role;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private String phone;

    private Role role;

    private boolean isVerified;

    private String otpCode;

    private LocalDateTime otpExpiresAt;

    @CreatedDate
    private LocalDateTime createdAt;

    // Constructors
    public User() {}

    public User(String id, String name, String email, String password,
                String phone, Role role, boolean isVerified,
                String otpCode, LocalDateTime otpExpiresAt, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.role = role;
        this.isVerified = isVerified;
        this.otpCode = otpCode;
        this.otpExpiresAt = otpExpiresAt;
        this.createdAt = createdAt;
    }

    // Getters
    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getPhone() { return phone; }
    public Role getRole() { return role; }
    public boolean isVerified() { return isVerified; }
    public String getOtpCode() { return otpCode; }
    public LocalDateTime getOtpExpiresAt() { return otpExpiresAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(Role role) { this.role = role; }
    public void setVerified(boolean verified) { isVerified = verified; }
    public void setOtpCode(String otpCode) { this.otpCode = otpCode; }
    public void setOtpExpiresAt(LocalDateTime otpExpiresAt) { this.otpExpiresAt = otpExpiresAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    // Builder pattern (since we used User.builder() in AuthService)
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String id;
        private String name;
        private String email;
        private String password;
        private String phone;
        private Role role;
        private boolean isVerified;
        private String otpCode;
        private LocalDateTime otpExpiresAt;
        private LocalDateTime createdAt;

        public Builder id(String id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder password(String password) { this.password = password; return this; }
        public Builder phone(String phone) { this.phone = phone; return this; }
        public Builder role(Role role) { this.role = role; return this; }
        public Builder isVerified(boolean isVerified) { this.isVerified = isVerified; return this; }
        public Builder otpCode(String otpCode) { this.otpCode = otpCode; return this; }
        public Builder otpExpiresAt(LocalDateTime otpExpiresAt) { this.otpExpiresAt = otpExpiresAt; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public User build() {
            User user = new User();
            user.id = this.id;
            user.name = this.name;
            user.email = this.email;
            user.password = this.password;
            user.phone = this.phone;
            user.role = this.role;
            user.isVerified = this.isVerified;
            user.otpCode = this.otpCode;
            user.otpExpiresAt = this.otpExpiresAt;
            user.createdAt = this.createdAt;
            return user;
        }
    }
}