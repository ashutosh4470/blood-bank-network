package com.bloodbank.app.auth.service;

import com.bloodbank.app.auth.dto.LoginRequest;
import com.bloodbank.app.auth.dto.LoginResponse;
import com.bloodbank.app.auth.dto.RegisterRequest;
import com.bloodbank.app.auth.util.JwtUtil;
import com.bloodbank.app.exception.BadRequestException;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.notification.service.EmailService;
import com.bloodbank.app.notification.service.EmailService;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;
	private final EmailService emailService; // ← Add this

	// ← Explicit constructor injection
	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil,
			EmailService emailService) { // ← Add this
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtUtil = jwtUtil;
		this.emailService = emailService; // ← Add this
	}

	public String register(RegisterRequest request) {
		if (userRepository.existsByEmail(request.getEmail())) {
			throw new BadRequestException("Email already registered");
		}

		User user = User.builder().name(request.getName()).email(request.getEmail())
				.password(passwordEncoder.encode(request.getPassword())).phone(request.getPhone())
				.role(request.getRole()).isVerified(false).build();

		userRepository.save(user);
		// Send welcome email
		emailService.sendWelcomeEmail(user.getEmail(), user.getName(), user.getRole().name());
		return "Registration successful. Please verify your email.";
	}

	public LoginResponse login(LoginRequest request) {
		User user = userRepository.findByEmail(request.getEmail())
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
			throw new BadRequestException("Invalid password");
		}

		String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

		return LoginResponse.builder().token(token).userId(user.getId()).name(user.getName()).email(user.getEmail())
				.role(user.getRole()).build();
	}
}