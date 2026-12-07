package com.smartfarm.smartfarm;

import com.smartfarm.smartfarm.entity.Role;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.repositories.UserRepo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@SpringBootApplication
@EnableScheduling
public class SmartfarmApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmartfarmApplication.class, args);
	}

	@Bean
	public CommandLineRunner createAdmin(
			UserRepo userRepo,
			PasswordEncoder passwordEncoder,
			@Value("${ADMIN_EMAIL:}") String adminEmail,
			@Value("${ADMIN_PASSWORD:}") String adminPassword) {
		return args -> {
			if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
				log.warn("ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin seeding.");
				return;
			}
			if (userRepo.findByEmail(adminEmail).isEmpty()) {
				User admin = User.builder()
						.name("Admin")
						.email(adminEmail)
						.password(passwordEncoder.encode(adminPassword))
						.role(Role.ADMIN)
						.build();
				userRepo.save(admin);
				log.info("Admin seeded for email: {}", adminEmail);
			} else {
				log.info("Admin already exists for email: {}", adminEmail);
			}
		};
	}
}