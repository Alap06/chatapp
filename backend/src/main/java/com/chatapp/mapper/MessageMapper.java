package com.chatapp.mapper;

import com.chatapp.dto.response.MessageDto;
import com.chatapp.entity.Message;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

/**
 * MapStruct mapper for Message entity ↔ MessageDto conversion.
 */
@Mapper(componentModel = "spring", uses = {UserMapper.class})
public interface MessageMapper {

    @Mapping(source = "conversation.id", target = "conversationId")
    MessageDto toDto(Message message);

    @Mapping(target = "conversation", ignore = true)
    Message toEntity(MessageDto dto);
}
