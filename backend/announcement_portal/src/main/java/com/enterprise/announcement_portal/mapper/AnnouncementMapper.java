package com.enterprise.announcement_portal.mapper;

import com.enterprise.announcement_portal.dto.announcement.AnnouncementResponse;
import com.enterprise.announcement_portal.model.Announcement;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class AnnouncementMapper {

    public AnnouncementResponse toResponse(Announcement announcement) {
        boolean isExpired = announcement.getExpiryDate().isBefore(LocalDate.now());
        return new AnnouncementResponse(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getDescription(),
                announcement.getExpiryDate(),
                announcement.isActive(),
                isExpired,
                announcement.getCreatedBy(),
                announcement.getCreatedAt()
        );
    }
}
