package com.chatapp.service;

import com.chatapp.dto.websocket.OnlineStatusNotification;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * User status service — manages online/offline state and broadcasts via WebSocket.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserStatusService {

    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    @Transactional
    public void setUserOnline(Long userId) {
        userRepository.updateOnlineStatus(userId, true, LocalDateTime.now());
        broadcastStatus(userId, true);
        log.debug("User {} is now online", userId);
    }

    @Transactional
    public void setUserOffline(Long userId) {
        LocalDateTime now = LocalDateTime.now();
        userRepository.updateOnlineStatus(userId, false, now);
        broadcastStatus(userId, false);
        log.debug("User {} is now offline", userId);
    }

    private void broadcastStatus(Long userId, boolean online) {
        userRepository.findById(userId).ifPresent(user -> {
            OnlineStatusNotification notification = OnlineStatusNotification.builder()
                    .userId(userId)
                    .username(user.getUsername())
                    .online(online)
                    .lastSeen(user.getLastSeen() != null ? user.getLastSeen().format(FORMATTER) : null)
                    .build();

            messagingTemplate.convertAndSend("/topic/online-status", notification);
        });
    }
}
