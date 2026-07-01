package com.chatapp.service;

import com.chatapp.dto.response.ConversationDto;
import com.chatapp.dto.response.MessageDto;
import com.chatapp.entity.Conversation;
import com.chatapp.entity.User;
import com.chatapp.exception.ConversationNotFoundException;
import com.chatapp.exception.UserNotFoundException;
import com.chatapp.mapper.ConversationMapper;
import com.chatapp.mapper.MessageMapper;
import com.chatapp.repository.ConversationRepository;
import com.chatapp.repository.MessageRepository;
import com.chatapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Conversation service — manages conversation lifecycle and retrieval.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final UserRepository userRepository;
    private final MessageRepository messageRepository;
    private final ConversationMapper conversationMapper;
    private final MessageMapper messageMapper;

    /**
     * Get or create a conversation between two users.
     * Ensures only ONE conversation exists per pair (idempotent).
     */
    @Transactional
    public ConversationDto getOrCreateConversation(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw new IllegalArgumentException("Cannot create a conversation with yourself");
        }

        return conversationRepository.findByUsers(currentUserId, targetUserId)
                .map(conv -> toDto(conv, currentUserId))
                .orElseGet(() -> {
                    User user1 = userRepository.findById(currentUserId)
                            .orElseThrow(() -> new UserNotFoundException(currentUserId));
                    User user2 = userRepository.findById(targetUserId)
                            .orElseThrow(() -> new UserNotFoundException(targetUserId));

                    Conversation conversation = Conversation.builder()
                            .user1(user1)
                            .user2(user2)
                            .createdAt(LocalDateTime.now())
                            .build();

                    conversation = conversationRepository.save(conversation);
                    log.info("New conversation created between {} and {}", currentUserId, targetUserId);
                    return toDto(conversation, currentUserId);
                });
    }

    /**
     * Get all conversations for a user.
     */
    public List<ConversationDto> getUserConversations(Long userId) {
        return conversationRepository.findByUserId(userId)
                .stream()
                .map(conv -> toDto(conv, userId))
                .toList();
    }

    /**
     * Get a single conversation by ID.
     */
    public ConversationDto getConversationById(Long conversationId, Long currentUserId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ConversationNotFoundException(conversationId));
        return toDto(conversation, currentUserId);
    }

    private ConversationDto toDto(Conversation conversation, Long currentUserId) {
        User otherUser = conversation.getUser1().getId().equals(currentUserId)
                ? conversation.getUser2()
                : conversation.getUser1();

        MessageDto lastMessageDto = null;
        if (conversation.getLastMessage() != null) {
            lastMessageDto = messageMapper.toDto(conversation.getLastMessage());
        }

        Long unreadCount = messageRepository.countUnreadByConversationIdAndUserId(
                conversation.getId(), currentUserId);

        return ConversationDto.builder()
                .id(conversation.getId())
                .otherUser(conversationMapper.userToDto(otherUser))
                .lastMessage(lastMessageDto)
                .unreadCount(unreadCount)
                .createdAt(conversation.getCreatedAt())
                .updatedAt(conversation.getUpdatedAt())
                .build();
    }
}
