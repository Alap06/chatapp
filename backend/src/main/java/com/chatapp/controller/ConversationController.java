package com.chatapp.controller;

import com.chatapp.dto.response.ConversationDto;
import com.chatapp.entity.User;
import com.chatapp.service.ConversationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Conversation controller — manage and retrieve conversations.
 */
@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    /**
     * GET /api/conversations — Get all conversations for current user
     */
    @GetMapping
    public ResponseEntity<List<ConversationDto>> getMyConversations(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(conversationService.getUserConversations(currentUser.getId()));
    }

    /**
     * POST /api/conversations/start/{targetUserId} — Start or retrieve a conversation
     */
    @PostMapping("/start/{targetUserId}")
    public ResponseEntity<ConversationDto> startConversation(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long targetUserId) {
        ConversationDto conversation = conversationService.getOrCreateConversation(
                currentUser.getId(), targetUserId);
        return ResponseEntity.ok(conversation);
    }

    /**
     * GET /api/conversations/{id} — Get a specific conversation
     */
    @GetMapping("/{id}")
    public ResponseEntity<ConversationDto> getConversation(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long id) {
        return ResponseEntity.ok(conversationService.getConversationById(id, currentUser.getId()));
    }
}
