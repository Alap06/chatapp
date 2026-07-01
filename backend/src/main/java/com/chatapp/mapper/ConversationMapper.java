package com.chatapp.mapper;

import com.chatapp.dto.response.ConversationDto;
import com.chatapp.dto.response.UserDto;
import com.chatapp.entity.Conversation;
import com.chatapp.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/**
 * MapStruct mapper for Conversation entity ↔ ConversationDto conversion.
 * Note: otherUser and unreadCount are computed by ConversationService, not mapped here directly.
 */
@Mapper(componentModel = "spring", uses = {UserMapper.class})
public interface ConversationMapper {

    @Mapping(target = "otherUser", ignore = true)
    @Mapping(target = "lastMessage", ignore = true)
    @Mapping(target = "unreadCount", ignore = true)
    ConversationDto toDto(Conversation conversation);

    UserDto userToDto(User user);
}
