package com.enterprise.announcement_portal.controller;

import com.enterprise.announcement_portal.dto.announcement.AnnouncementRequest;
import com.enterprise.announcement_portal.dto.announcement.AnnouncementResponse;
import com.enterprise.announcement_portal.dto.announcement.VisibilityRequest;
import com.enterprise.announcement_portal.dto.common.ApiResponse;
import com.enterprise.announcement_portal.service.AnnouncementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<AnnouncementResponse>>> getActiveAnnouncements() {
        return ResponseEntity.ok(
                ApiResponse.success("Active announcements fetched successfully",
                        announcementService.getActiveAnnouncements()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AnnouncementResponse>>> getAllAnnouncements() {
        return ResponseEntity.ok(
                ApiResponse.success("All announcements fetched successfully",
                        announcementService.getAllAnnouncements()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> create(
            @Valid @RequestBody AnnouncementRequest request,
            Authentication authentication) {
        AnnouncementResponse created = announcementService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Announcement created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> update(
            @PathVariable String id,
            @Valid @RequestBody AnnouncementRequest request) {
        AnnouncementResponse updated = announcementService.update(id, request);
        return ResponseEntity.ok(
                ApiResponse.success("Announcement updated successfully", updated));
    }

    @PatchMapping("/{id}/visibility")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementResponse>> updateVisibility(
            @PathVariable String id,
            @Valid @RequestBody VisibilityRequest request) {
        AnnouncementResponse updated = announcementService.updateVisibility(id, request);
        return ResponseEntity.ok(
                ApiResponse.success("Announcement visibility updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        announcementService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Announcement deleted successfully"));
    }
}
