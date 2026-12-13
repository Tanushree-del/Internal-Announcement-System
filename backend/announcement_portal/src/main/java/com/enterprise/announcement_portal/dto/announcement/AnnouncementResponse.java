package com.enterprise.announcement_portal.dto.announcement;

import java.time.Instant;
import java.time.LocalDate;

public record AnnouncementResponse(
        String id,
        String title,
        String description,
        LocalDate expiryDate,
        boolean active,
        boolean expired,
        String createdBy,
        Instant createdAt
) {}
