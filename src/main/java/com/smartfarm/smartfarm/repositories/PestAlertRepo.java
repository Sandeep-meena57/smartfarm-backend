package com.smartfarm.smartfarm.repositories;

import com.smartfarm.smartfarm.entity.PestAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
@Repository
public interface PestAlertRepo extends JpaRepository<PestAlert,Long> {
    List<PestAlert> findByRegionIgnoreCase(String region);
    Page<PestAlert> findByRegionIgnoreCase(String region, Pageable pageable);
    List<PestAlert> findByCropAffected(String cropAffected);
}
