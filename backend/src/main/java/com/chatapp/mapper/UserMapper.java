package com.chatapp.mapper;

import com.chatapp.dto.response.UserDto;
import com.chatapp.entity.User;
import org.mapstruct.Mapper;

/**
 * MapStruct mapper for User entity ↔ UserDto conversion.
 */
@Mapper(componentModel = "spring")
public interface UserMapper {

    UserDto toDto(User user);

    User toEntity(UserDto dto);
}
