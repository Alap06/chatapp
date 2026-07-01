package com.chatapp.dto.websocket;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * WebSocket online status notification.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OnlineStatusNotification {

    private Long userId;
    private String username;
    private boolean online;
    private String lastSeen;
}
