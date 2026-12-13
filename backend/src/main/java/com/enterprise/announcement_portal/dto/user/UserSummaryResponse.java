package com.enterprise.announcement_portal.dto.user;

import com.enterprise.announcement_portal.model.enums.Role;
import java.time.Instant;
import java.util.Set;

public record UserSummaryResponse(
        String id,
        String name,
        String email,
        Set<Role> roles,
        Instant createdAt
) {}
