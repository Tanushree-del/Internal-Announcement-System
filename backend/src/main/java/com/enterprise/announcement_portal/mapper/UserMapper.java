package com.enterprise.announcement_portal.mapper;

import com.enterprise.announcement_portal.dto.user.UserSummaryResponse;
import com.enterprise.announcement_portal.model.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserSummaryResponse toSummary(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRoles(),
                user.getCreatedAt()
        );
    }
}
