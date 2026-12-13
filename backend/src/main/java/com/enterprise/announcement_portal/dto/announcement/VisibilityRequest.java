package com.enterprise.announcement_portal.dto.announcement;

import jakarta.validation.constraints.NotNull;

public record VisibilityRequest(
        @NotNull(message = "Active status is required")
        Boolean active
) {}
