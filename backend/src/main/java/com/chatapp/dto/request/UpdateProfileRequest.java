package com.chatapp.dto.request;

import lombok.Data;

/**
 * Profile update request DTO.
 */
@Data
public class UpdateProfileRequest {
    private String name;
    private String avatar;
}
