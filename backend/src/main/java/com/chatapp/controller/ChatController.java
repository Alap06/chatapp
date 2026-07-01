package com.chatapp.controller;

import com.chatapp.dto.request.SendMessageRequest;
import com.chatapp.dto.response.MessageDto;
import com.chatapp.dto.websocket.TypingNotification;
import com.chatapp.entity.User;
import com.chatapp.service.MessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SubscribeMapping;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;

/**
 * WebSocket Chat Controller — handles real-time message exchange.
 *
 * Flow:
 * Client → /app/chat.send → MessageService → /topic/conversation/{id}
 * Client → /app/chat.typing → /topic/conversation/{id}/typing
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Handle chat message via WebSocket.
     * Destination: /app/chat.send
     */
    @MessageMapping("/chat.send")
    public void sendMessage(
            @Payload SendMessageRequest request,
            @AuthenticationPrincipal User sender) {

        if (sender == null) {
            log.warn("Unauthenticated WebSocket message attempt");
            return;
        }

        try {
            MessageDto messageDto = messageService.sendMessage(sender.getId(), request);
            log.debug("WebSocket message sent by {} in conversation {}", sender.getUsername(), request.getConversationId());
        } catch (Exception e) {
            log.error("Error processing WebSocket message: {}", e.getMessage());
        }
    }

    /**
     * Handle typing indicator via WebSocket.
     * Destination: /app/chat.typing
     * Broadcasts to: /topic/conversation/{id}/typing
     */
    @MessageMapping("/chat.typing")
    public void handleTyping(
            @Payload TypingNotification notification,
            @AuthenticationPrincipal User sender) {

        if (sender == null) return;

        notification.setSenderId(sender.getId());
        notification.setSenderUsername(sender.getUsername());
        notification.setSenderName(sender.getName());

        messagingTemplate.convertAndSend(
                "/topic/conversation/" + notification.getConversationId() + "/typing",
                notification
        );
    }
}
