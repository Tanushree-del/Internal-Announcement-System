package com.enterprise.announcement_portal.config;

import com.enterprise.announcement_portal.model.User;
import com.enterprise.announcement_portal.model.enums.Role;
import com.enterprise.announcement_portal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String name;
    private final String email;
    private final String password;

    public AdminInitializer(
            UserRepository users,
            PasswordEncoder encoder,
            @Value("${app.admin.name}") String name,
            @Value("${app.admin.email}") String email,
            @Value("${app.admin.password}") String password) {
        this.users = users;
        this.encoder = encoder;
        this.name = name;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (users.countByRolesContaining(Role.ADMIN) > 0) {
            return;
        }
        String normalizedEmail = email.trim().toLowerCase();
        if (users.existsByEmail(normalizedEmail)) {
            return;
        }
        User admin = new User(name.trim(), normalizedEmail, encoder.encode(password), Set.of(Role.ADMIN));
        users.save(admin);
    }
}
