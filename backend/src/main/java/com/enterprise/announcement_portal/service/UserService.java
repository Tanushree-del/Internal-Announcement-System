package com.enterprise.announcement_portal.service;

import com.enterprise.announcement_portal.dto.admin.CreateUserRequest;
import com.enterprise.announcement_portal.dto.user.UserSummaryResponse;
import com.enterprise.announcement_portal.mapper.UserMapper;
import com.enterprise.announcement_portal.model.User;
import com.enterprise.announcement_portal.model.enums.Role;
import com.enterprise.announcement_portal.repository.AnnouncementRepository;
import com.enterprise.announcement_portal.repository.UserRepository;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class UserService {

    private final UserRepository users;
    private final AnnouncementRepository announcements;
    private final PasswordEncoder encoder;
    private final UserMapper mapper;

    public UserService(
            UserRepository users,
            AnnouncementRepository announcements,
            PasswordEncoder encoder,
            UserMapper mapper) {
        this.users = users;
        this.announcements = announcements;
        this.encoder = encoder;
        this.mapper = mapper;
    }

    public List<UserSummaryResponse> listAll() {
        return users.findAll().stream()
                .map(mapper::toSummary)
                .toList();
    }

    public UserSummaryResponse createByAdmin(CreateUserRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User(
                req.name().trim(),
                email,
                encoder.encode(req.password()),
                Set.copyOf(req.roles())
        );

        try {
            return mapper.toSummary(users.save(user));
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }
    }

    public Map<String, Object> getDashboardStats() {
        long totalUsers = users.count();
        long adminCount = users.countByRolesContaining(Role.ADMIN);
        long employeeCount = users.countByRolesContaining(Role.EMPLOYEE);
        long totalAnnouncements = announcements.count();
        LocalDate today = LocalDate.now();
        long activeAnnouncements = announcements.findAll()
                .stream()
                .filter(a -> a.isActive() && a.getExpiryDate() != null && !a.getExpiryDate().isBefore(today))
                .count();


        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("adminCount", adminCount);
        stats.put("employeeCount", employeeCount);
        stats.put("totalAnnouncements", totalAnnouncements);
        stats.put("activeAnnouncements", activeAnnouncements);
        return stats;
    }
}
