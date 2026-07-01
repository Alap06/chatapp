package com.chatapp.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * WebSocket typing notification payload.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TypingNotification {

    private Long senderId;
    private String senderUsername;
    private String senderName;
    private Long conversationId;
    private boolean typing;
}
