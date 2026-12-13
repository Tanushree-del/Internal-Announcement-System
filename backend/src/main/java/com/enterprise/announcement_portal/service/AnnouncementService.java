package com.enterprise.announcement_portal.service;

import com.enterprise.announcement_portal.dto.announcement.AnnouncementRequest;
import com.enterprise.announcement_portal.dto.announcement.AnnouncementResponse;
import com.enterprise.announcement_portal.dto.announcement.VisibilityRequest;
import com.enterprise.announcement_portal.mapper.AnnouncementMapper;
import com.enterprise.announcement_portal.model.Announcement;
import com.enterprise.announcement_portal.repository.AnnouncementRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcements;
    private final AnnouncementMapper mapper;

    public AnnouncementService(AnnouncementRepository announcements, AnnouncementMapper mapper) {
        this.announcements = announcements;
        this.mapper = mapper;
    }

        // EMPLOYEE & ADMIN: Automatically filters out expired and hidden announcements
    public List<AnnouncementResponse> getActiveAnnouncements() {
        LocalDate today = LocalDate.now();
        return announcements.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(Announcement::isActive)
                .filter(a -> a.getExpiryDate() != null && !a.getExpiryDate().isBefore(today))
                .map(mapper::toResponse)
                .toList();
    }


    // ADMIN ONLY: Returns all announcements (including expired & hidden)
    public List<AnnouncementResponse> getAllAnnouncements() {
        return announcements.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    // ADMIN ONLY: Create new announcement
    public AnnouncementResponse create(AnnouncementRequest req, String adminEmail) {
        Announcement announcement = new Announcement(
                req.title().trim(),
                req.description().trim(),
                req.expiryDate(),
                adminEmail
        );
        return mapper.toResponse(announcements.save(announcement));
    }

    // ADMIN ONLY: Update title, description, or expiryDate
    public AnnouncementResponse update(String id, AnnouncementRequest req) {
        Announcement announcement = findByIdOrThrow(id);
        announcement.setTitle(req.title().trim());
        announcement.setDescription(req.description().trim());
        announcement.setExpiryDate(req.expiryDate());
        return mapper.toResponse(announcements.save(announcement));
    }

    // ADMIN ONLY: Control announcement visibility (active = true/false)
    public AnnouncementResponse updateVisibility(String id, VisibilityRequest req) {
        Announcement announcement = findByIdOrThrow(id);
        announcement.setActive(req.active());
        return mapper.toResponse(announcements.save(announcement));
    }

    // ADMIN ONLY: Delete announcement
    public void delete(String id) {
        Announcement announcement = findByIdOrThrow(id);
        announcements.delete(announcement);
    }

    private Announcement findByIdOrThrow(String id) {
        return announcements.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));
    }
}
