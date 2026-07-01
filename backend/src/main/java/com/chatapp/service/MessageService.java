package com.chatapp.service;

import com.chatapp.dto.request.SendMessageRequest;
import com.chatapp.dto.response.MessageDto;
import com.chatapp.entity.*;
import com.chatapp.exception.ConversationNotFoundException;
import com.chatapp.exception.UserNotFoundException;
import com.chatapp.mapper.MessageMapper;
import com.chatapp.repository.ConversationRepository;
import com.chatapp.repository.MessageRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Message service — handles sending, retrieving, and marking messages as read.
 * Broadcasts new messages via WebSocket for real-time delivery.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class MessageService {

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;
    private final MessageMapper messageMapper;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Send a message and broadcast it in real-time.
     * Uses Optimistic UI pattern — persists first, then broadcasts.
     */
    public MessageDto sendMessage(Long senderId, SendMessageRequest request) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new UserNotFoundException(senderId));

        Conversation conversation;
        User receiver;

        if (request.getConversationId() != null) {
            conversation = conversationRepository.findById(request.getConversationId())
                    .orElseThrow(() -> new ConversationNotFoundException(request.getConversationId()));
            receiver = conversation.getUser1().getId().equals(senderId)
                    ? conversation.getUser2()
                    : conversation.getUser1();
        } else {
            receiver = userRepository.findById(request.getReceiverId())
                    .orElseThrow(() -> new UserNotFoundException(request.getReceiverId()));
            conversation = conversationRepository.findByUsers(senderId, request.getReceiverId())
                    .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));
        }

        // Build and persist message
        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .conversation(conversation)
                .content(request.getContent())
                .status(MessageStatus.SENT)
                .timestamp(LocalDateTime.now())
                .build();

        message = messageRepository.save(message);

        // Update conversation last message
        conversation.setLastMessage(message);
        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        MessageDto messageDto = messageMapper.toDto(message);

        // Broadcast via WebSocket to conversation topic
        messagingTemplate.convertAndSend(
                "/topic/conversation/" + conversation.getId(),
                messageDto
        );

        // Also send to receiver's personal queue for notification
        messagingTemplate.convertAndSendToUser(
                receiver.getUsername(),
                "/queue/messages",
                messageDto
        );

        log.debug("Message sent from {} to {} in conversation {}", senderId, receiver.getId(), conversation.getId());
        return messageDto;
    }

    /**
     * Retrieve paginated message history for a conversation.
     */
    @Transactional(readOnly = true)
    public List<MessageDto> getMessageHistory(Long conversationId, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<Message> messages = messageRepository.findByConversationIdOrderByTimestampDesc(conversationId, pageRequest);

        // Return in chronological order (reverse the DESC result)
        return messages.getContent()
                .stream()
                .sorted((a, b) -> a.getTimestamp().compareTo(b.getTimestamp()))
                .map(messageMapper::toDto)
                .toList();
    }

    /**
     * Mark all messages in a conversation as READ for the given user.
     * Broadcasts read receipts via WebSocket.
     */
    public void markMessagesAsRead(Long conversationId, Long userId) {
        int count = messageRepository.markMessagesAsRead(conversationId, userId, MessageStatus.READ);

        if (count > 0) {
            // Broadcast read receipt
            messagingTemplate.convertAndSend(
                    "/topic/conversation/" + conversationId + "/read",
                    userId
            );
            log.debug("Marked {} messages as read in conversation {} for user {}", count, conversationId, userId);
        }
    }
}
