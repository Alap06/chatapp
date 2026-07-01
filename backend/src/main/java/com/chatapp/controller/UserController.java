package com.chatapp.controller;

import com.chatapp.dto.request.UpdateProfileRequest;
import com.chatapp.dto.response.UserDto;
import com.chatapp.entity.User;
import com.chatapp.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * User controller — user listing, search, and profile endpoints.
 */
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * GET /api/users — Get all users (except current), with optional search
     */
    @GetMapping
    public ResponseEntity<List<UserDto>> getUsers(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) String search) {

        List<UserDto> users = (search != null && !search.isBlank())
                ? userService.searchUsers(currentUser.getId(), search)
                : userService.getAllUsers(currentUser.getId());

        return ResponseEntity.ok(users);
    }

    /**
     * GET /api/users/online — Get currently online users
     */
    @GetMapping("/online")
    public ResponseEntity<List<UserDto>> getOnlineUsers() {
        return ResponseEntity.ok(userService.getOnlineUsers());
    }

    /**
     * GET /api/users/{id} — Get user by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    /**
     * GET /api/profile — Get current user's profile
     */
    @GetMapping("/profile")
    public ResponseEntity<UserDto> getProfile(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(userService.getUserById(currentUser.getId()));
    }

    /**
     * PUT /api/profile — Update current user's profile
     */
    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(
            @AuthenticationPrincipal User currentUser,
            @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(currentUser.getId(), request));
    }
}
