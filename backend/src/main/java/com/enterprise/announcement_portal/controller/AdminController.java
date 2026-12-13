package com.enterprise.announcement_portal.controller;

import com.enterprise.announcement_portal.dto.admin.CreateUserRequest;
import com.enterprise.announcement_portal.dto.common.ApiResponse;
import com.enterprise.announcement_portal.dto.user.UserSummaryResponse;
import com.enterprise.announcement_portal.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        return ResponseEntity.ok(
                ApiResponse.success("Admin dashboard loaded", userService.getDashboardStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserSummaryResponse>>> listUsers() {
        return ResponseEntity.ok(
                ApiResponse.success("Users fetched successfully", userService.listAll()));
    }

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserSummaryResponse created = userService.createByAdmin(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User created successfully", created));
    }
}
