package com.enterprise.announcement_portal.repository;

import com.enterprise.announcement_portal.model.Announcement;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

public interface AnnouncementRepository extends MongoRepository<Announcement, String> {
    // Employee view: only active announcements that have NOT expired
    List<Announcement> findByActiveTrueAndExpiryDateGreaterThanEqualOrderByCreatedAtDesc(LocalDate currentDate);

    // Admin view: all announcements sorted by newest first
    List<Announcement> findAllByOrderByCreatedAtDesc();
}
