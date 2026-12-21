package com.medislot.service.admin.impl;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.Specialization;
import com.medislot.entity.User;
import com.medislot.entity.enums.Role;
import com.medislot.exception.DuplicateResourceException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.common.DoctorMapper;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.SpecializationRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.service.admin.AdminDoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminDoctorServiceImpl implements AdminDoctorService {

    private final UserRepository userRepo;
    private final DoctorRepository doctorRepo;
    private final SpecializationRepository specializationRepo;
    private final PasswordEncoder encoder;

    @Override
    @Transactional
    public DoctorResponse create(CreateDoctorRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        if (userRepo.existsByEmail(email)) {
            throw new DuplicateResourceException("Email is already registered");
        }

        Specialization specialization = specializationRepo.findById(req.getSpecializationId())
                .orElseThrow(() -> new ResourceNotFoundException("Specialization not found"));

        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(req.getPhone());
        user.setPasswordHash(encoder.encode(req.getTempPassword()));
        user.setRole(Role.DOCTOR);
        user.setActive(true);
        user.setMustChangePassword(true);
        userRepo.save(user);

        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setSpecialization(specialization);
        doctor.setQualification(req.getQualification());
        doctor.setExperienceYears(req.getExperienceYears() == null ? null : req.getExperienceYears().shortValue());
        doctorRepo.save(doctor);

        return DoctorMapper.toResponse(doctor);
    }
}
