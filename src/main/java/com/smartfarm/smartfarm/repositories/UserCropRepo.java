package com.smartfarm.smartfarm.repositories;


import com.smartfarm.smartfarm.entity.UserCrop;
import com.smartfarm.smartfarm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserCropRepo extends JpaRepository<UserCrop, Long> {
    List<UserCrop> findByUser(User user);

    @Query("SELECT uc FROM UserCrop uc JOIN FETCH uc.crop WHERE uc.user = :user")
    List<UserCrop> findByUserWithCrop(@Param("user") User user);
}

