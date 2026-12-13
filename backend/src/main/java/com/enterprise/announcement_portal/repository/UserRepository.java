package com.enterprise.announcement_portal.repository;

import com.enterprise.announcement_portal.model.User;
import com.enterprise.announcement_portal.model.enums.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRolesContaining(Role role);
    List<User> findTop5ByOrderByCreatedAtDesc();
}
