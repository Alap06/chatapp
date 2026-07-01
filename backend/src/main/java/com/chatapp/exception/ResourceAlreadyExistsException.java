package com.chatapp.exception;

/**
 * Thrown for duplicate resource violations (e.g., username/email already taken).
 */
public class ResourceAlreadyExistsException extends RuntimeException {
    public ResourceAlreadyExistsException(String message) {
        super(message);
    }
}
