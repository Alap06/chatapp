package com.chatapp.service;

import com.chatapp.dto.request.UpdateProfileRequest;
import com.chatapp.dto.response.UserDto;
import com.chatapp.entity.User;
import com.chatapp.exception.UserNotFoundException;
import com.chatapp.mapper.UserMapper;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * User service — handles user retrieval, search, and profile management.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    /**
     * Get all users except the current user, ordered by online status.
     */
    public List<UserDto> getAllUsers(Long currentUserId) {
        return userRepository.findAllExceptCurrent(currentUserId)
                .stream()
                .map(userMapper::toDto)
                .toList();
    }

    /**
     * Get only online users.
     */
    public List<UserDto> getOnlineUsers() {
        return userRepository.findByOnlineTrue()
                .stream()
                .map(userMapper::toDto)
                .toList();
    }

    /**
     * Search users by name or username.
     */
    public List<UserDto> searchUsers(Long currentUserId, String query) {
        if (query == null || query.isBlank()) {
            return getAllUsers(currentUserId);
        }
        return userRepository.searchUsers(currentUserId, query.trim())
                .stream()
                .map(userMapper::toDto)
                .toList();
    }

    /**
     * Get user by ID.
     */
    public UserDto getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));
        return userMapper.toDto(user);
    }

    /**
     * Update user profile (name and avatar).
     */
    @Transactional
    public UserDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }
        if (request.getAvatar() != null) {
            user.setAvatar(request.getAvatar());
        }

        user = userRepository.save(user);
        log.info("Profile updated for user: {}", userId);
        return userMapper.toDto(user);
    }
}
