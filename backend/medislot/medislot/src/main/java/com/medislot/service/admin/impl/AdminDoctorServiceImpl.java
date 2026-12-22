package com.medislot.service.admin.impl;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.Specialization;
import com.medislot.entity.User;
import com.medislot.entity.enums.Role;
import com.medislot.exception.DuplicateResourceException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.common.DoctorMapper;
import com.medislot.repository.admin.AdminDoctorReadRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.SpecializationRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.service.admin.AdminDoctorService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminDoctorServiceImpl implements AdminDoctorService {

    private final UserRepository userRepo;
    private final DoctorRepository doctorRepo;
    private final AdminDoctorReadRepository doctorReadRepo;
    private final SpecializationRepository specializationRepo;
    private final PasswordEncoder encoder;

    @Override
    @Transactional
    public DoctorResponse create(CreateDoctorRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        ensureEmailNotRegistered(email);
        Specialization specialization = findSpecialization(req.getSpecializationId());

        User user = buildDoctorUser(req, email);
        userRepo.save(user);
        Doctor doctor = buildDoctorProfile(req, user, specialization);
        doctorRepo.save(doctor);

        return DoctorMapper.toResponse(doctor);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<DoctorResponse> list(String q, Pageable pageable) {
        String query = q == null ? "" : q.trim();
        Page<Doctor> page = doctorReadRepo.search(query, pageable);
        return PageResponse.from(page, page.getContent().stream().map(DoctorMapper::toResponse).toList());
    }

    private void ensureEmailNotRegistered(String email) {
        if (userRepo.existsByEmail(email)) {
            throw new DuplicateResourceException("Email is already registered");
        }
    }

    private Specialization findSpecialization(Long specializationId) {
        return specializationRepo.findById(specializationId)
                .orElseThrow(() -> new ResourceNotFoundException("Specialization not found"));
    }

    /** New doctors start active and must change the temporary password on first login. */
    private User buildDoctorUser(CreateDoctorRequest req, String email) {
        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(req.getPhone());
        user.setPasswordHash(encoder.encode(req.getTempPassword()));
        user.setRole(Role.DOCTOR);
        user.setActive(true);
        user.setMustChangePassword(true);
        return user;
    }

    private Doctor buildDoctorProfile(CreateDoctorRequest req, User user, Specialization specialization) {
        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setSpecialization(specialization);
        doctor.setQualification(req.getQualification());
        doctor.setExperienceYears(req.getExperienceYears() == null ? null : req.getExperienceYears().shortValue());
        return doctor;
    }
}
