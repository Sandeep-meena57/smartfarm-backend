package com.smartfarm.smartfarm.service;

import com.smartfarm.smartfarm.DTO.UserCropResponse;
import com.smartfarm.smartfarm.entity.Crop;
import com.smartfarm.smartfarm.entity.User;
import com.smartfarm.smartfarm.entity.UserCrop;
import com.smartfarm.smartfarm.exception.BadRequestException;
import com.smartfarm.smartfarm.exception.ResourceNotFoundException;
import com.smartfarm.smartfarm.repositories.CropRepo;
import com.smartfarm.smartfarm.repositories.UserCropRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserCropService {

    private final UserCropRepo userCropRepo;
    private final CropRepo cropRepo;
    private final CurrentUserService currentUserService;

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    public UserCropResponse createUserCrop(Long cropId, double areaInAcres, String notes, LocalDate sowingDate) {
        if (areaInAcres <= 0 || areaInAcres > 1000) {
            throw new BadRequestException("areaInAcres must be greater than 0 and at most 1000");
        }
        if (sowingDate == null || sowingDate.isAfter(LocalDate.now(IST_ZONE).plusYears(1))) {
            throw new BadRequestException("sowingDate cannot be more than 1 year in the future");
        }

        User user = currentUserService.getCurrentUser();
        Crop crop = cropRepo.findById(cropId)
                .orElseThrow(() -> new ResourceNotFoundException("Crop not found with id: " + cropId));

        UserCrop userCrop = UserCrop.builder()
                .user(user)
                .crop(crop)
                .areaInAcres(areaInAcres)
                .sowingDate(sowingDate)
                .notes(notes)
                .build();

        return UserCropResponse.from(userCropRepo.save(userCrop));
    }

    public List<UserCropResponse> getMyCrops() {
        User user = currentUserService.getCurrentUser();
        return userCropRepo.findByUserWithCrop(user).stream()
                .map(UserCropResponse::from)
                .toList();
    }

    public List<UserCrop> getMyCropEntities(User user) {
        return userCropRepo.findByUserWithCrop(user);
    }

    public void deleteUserCrop(Long id) {
        UserCrop userCrop = userCropRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User crop not found with id: " + id));
        String email = currentUserService.getCurrentUserEmail();
        if (userCrop.getUser() == null || !userCrop.getUser().getEmail().equals(email)) {
            throw new AccessDeniedException("You do not have permission to delete this crop");
        }
        userCropRepo.delete(userCrop);
    }
}
