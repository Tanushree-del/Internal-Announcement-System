package com.enterprise.announcement_portal.dto.auth;

import com.enterprise.announcement_portal.model.enums.Role;
import java.util.Set;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long accessTokenExpiresInSeconds,
        String email,
        Set<Role> roles
) {}
