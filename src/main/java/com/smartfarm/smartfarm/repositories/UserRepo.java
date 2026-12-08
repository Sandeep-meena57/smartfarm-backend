package com.smartfarm.smartfarm.repositories;

import com.smartfarm.smartfarm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepo extends JpaRepository<User,Long> {
    Optional<User> findByEmail(String email);

    @Query("SELECT DISTINCT u.district FROM User u WHERE u.district IS NOT NULL AND TRIM(u.district) <> ''")
    List<String> findDistinctDistricts();
}
