package com.chatapp.exception;

/**
 * Thrown when a requested conversation is not found.
 */
public class ConversationNotFoundException extends RuntimeException {
    public ConversationNotFoundException(Long id) {
        super("Conversation not found with id: " + id);
    }
}
