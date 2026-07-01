package com.chatapp.repository;

import com.chatapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * User repository — handles all user-related database operations.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    List<User> findByOnlineTrue();

    @Query("SELECT u FROM User u WHERE u.id != :userId " +
           "AND (LOWER(u.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<User> searchUsers(@Param("userId") Long userId, @Param("query") String query);

    @Modifying
    @Query("UPDATE User u SET u.online = :online, u.lastSeen = :lastSeen WHERE u.id = :userId")
    void updateOnlineStatus(@Param("userId") Long userId,
                            @Param("online") Boolean online,
                            @Param("lastSeen") LocalDateTime lastSeen);

    @Query("SELECT u FROM User u WHERE u.id != :currentUserId ORDER BY u.online DESC, u.name ASC")
    List<User> findAllExceptCurrent(@Param("currentUserId") Long currentUserId);
}
