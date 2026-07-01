package com.chatapp.entity;

/**
 * Message delivery status enum.
 * Tracks the lifecycle of a message from sending to reading.
 */
public enum MessageStatus {
    /** Message has been sent by the sender */
    SENT,
    /** Message has been delivered to recipient's device */
    DELIVERED,
    /** Message has been read by the recipient */
    READ
}
