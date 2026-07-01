package com.chatapp.controller;

import com.chatapp.dto.request.SendMessageRequest;
import com.chatapp.dto.response.MessageDto;
import com.chatapp.entity.User;
import com.chatapp.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Message REST controller — send messages and retrieve history.
 */
@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    /**
     * GET /api/messages/{conversationId} — Get paginated message history
     */
    @GetMapping("/{conversationId}")
    public ResponseEntity<List<MessageDto>> getMessages(
            @PathVariable Long conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        List<MessageDto> messages = messageService.getMessageHistory(conversationId, page, size);
        return ResponseEntity.ok(messages);
    }

    /**
     * POST /api/messages — Send a message (REST fallback for non-WebSocket clients)
     */
    @PostMapping
    public ResponseEntity<MessageDto> sendMessage(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody SendMessageRequest request) {

        MessageDto message = messageService.sendMessage(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(message);
    }

    /**
     * PUT /api/messages/{conversationId}/read — Mark messages as read
     */
    @PutMapping("/{conversationId}/read")
    public ResponseEntity<Void> markAsRead(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long conversationId) {

        messageService.markMessagesAsRead(conversationId, currentUser.getId());
        return ResponseEntity.noContent().build();
    }
}
