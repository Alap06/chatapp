package com.chatapp.service;

import com.chatapp.dto.request.LoginRequest;
import com.chatapp.dto.request.RegisterRequest;
import com.chatapp.dto.response.AuthResponse;
import com.chatapp.dto.response.UserDto;
import com.chatapp.entity.User;
import com.chatapp.exception.ResourceAlreadyExistsException;
import com.chatapp.exception.UserNotFoundException;
import com.chatapp.mapper.UserMapper;
import com.chatapp.repository.UserRepository;
import com.chatapp.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Authentication service — handles user registration, login, and token management.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserStatusService userStatusService;

    /**
     * Register a new user account.
     * Validates uniqueness of username and email before persisting.
     */
    public AuthResponse register(RegisterRequest request) {
        // Check for existing username
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ResourceAlreadyExistsException("Username '" + request.getUsername() + "' is already taken");
        }

        // Check for existing email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResourceAlreadyExistsException("Email '" + request.getEmail() + "' is already registered");
        }

        // Build and save user
        User user = User.builder()
                .name(request.getName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .online(false)
                .createdAt(LocalDateTime.now())
                .build();

        user = userRepository.save(user);
        log.info("New user registered: {}", user.getUsername());

        // Generate tokens
        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);
        UserDto userDto = userMapper.toDto(user);

        return AuthResponse.of(accessToken, refreshToken, jwtService.getAccessTokenExpiration(), userDto);
    }

    /**
     * Authenticate an existing user and generate JWT tokens.
     */
    public AuthResponse login(LoginRequest request) {
        // Authenticate via Spring Security (throws BadCredentialsException on failure)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UserNotFoundException(request.getUsername()));

        // Set user as online
        userStatusService.setUserOnline(user.getId());

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        // Re-fetch to get updated online status
        user = userRepository.findById(user.getId()).orElseThrow();
        UserDto userDto = userMapper.toDto(user);

        log.info("User logged in: {}", user.getUsername());
        return AuthResponse.of(accessToken, refreshToken, jwtService.getAccessTokenExpiration(), userDto);
    }

    /**
     * Log out a user — sets them offline and clears their session.
     */
    public void logout(Long userId) {
        userStatusService.setUserOffline(userId);
        log.info("User logged out: {}", userId);
    }

    /**
     * Refresh access token using a valid refresh token.
     */
    @Transactional(readOnly = true)
    public AuthResponse refreshToken(String refreshToken) {
        String username = jwtService.extractUsername(refreshToken);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(username));

        if (!jwtService.isTokenValid(refreshToken, user)) {
            throw new IllegalArgumentException("Invalid or expired refresh token");
        }

        String newAccessToken = jwtService.generateAccessToken(user);
        String newRefreshToken = jwtService.generateRefreshToken(user);
        UserDto userDto = userMapper.toDto(user);

        return AuthResponse.of(newAccessToken, newRefreshToken, jwtService.getAccessTokenExpiration(), userDto);
    }
}
