package com.chatapp.repository;

import com.chatapp.entity.Message;
import com.chatapp.entity.MessageStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Message repository — handles message persistence and retrieval with pagination.
 */
@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    /**
     * Retrieve paginated messages for a conversation, ordered newest first.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id = :conversationId ORDER BY m.timestamp DESC")
    Page<Message> findByConversationIdOrderByTimestampDesc(@Param("conversationId") Long conversationId, Pageable pageable);

    /**
     * Retrieve all messages for a conversation, ordered chronologically.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id = :conversationId ORDER BY m.timestamp ASC")
    List<Message> findByConversationIdOrderByTimestampAsc(@Param("conversationId") Long conversationId);

    /**
     * Count unread messages in a conversation for a specific user.
     */
    @Query("SELECT COUNT(m) FROM Message m WHERE m.conversation.id = :conversationId " +
           "AND m.receiver.id = :userId AND m.status != 'READ'")
    Long countUnreadByConversationIdAndUserId(@Param("conversationId") Long conversationId,
                                              @Param("userId") Long userId);

    /**
     * Mark all messages as read in a conversation for a specific receiver.
     */
    @Modifying
    @Query("UPDATE Message m SET m.status = :status WHERE m.conversation.id = :conversationId " +
           "AND m.receiver.id = :receiverId AND m.status != 'READ'")
    int markMessagesAsRead(@Param("conversationId") Long conversationId,
                           @Param("receiverId") Long receiverId,
                           @Param("status") MessageStatus status);

    /**
     * Find the last message of a conversation.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id = :conversationId ORDER BY m.timestamp DESC")
    List<Message> findLastMessageByConversationId(@Param("conversationId") Long conversationId, Pageable pageable);
}
