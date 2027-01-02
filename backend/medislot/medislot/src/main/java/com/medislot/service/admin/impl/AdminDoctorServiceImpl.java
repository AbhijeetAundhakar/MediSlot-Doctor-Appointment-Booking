package com.medislot.service.admin.impl;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.admin.DoctorDetailsRequest;
import com.medislot.dto.admin.UpdateDoctorRequest;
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
        ensureEmailNotRegistered(normalizedEmail(req));
        Doctor doctor = new Doctor();
        doctor.setUser(buildDoctorUser(req.getTempPassword()));
        applyDetails(doctor, req);

        userRepo.save(doctor.getUser());
        doctorRepo.save(doctor);
        return DoctorMapper.toResponse(doctor);
    }

    @Override
    @Transactional
    public DoctorResponse update(Long doctorId, UpdateDoctorRequest req) {
        Doctor doctor = findDoctor(doctorId);
        String newEmail = normalizedEmail(req);
        if (!newEmail.equals(doctor.getUser().getEmail())) {
            ensureEmailNotRegistered(newEmail);
        }
        applyDetails(doctor, req);
        return DoctorMapper.toResponse(doctor);
    }

    @Override
    @Transactional
    public void setActive(Long doctorId, boolean active) {
        findDoctor(doctorId).getUser().setActive(active);
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorResponse getById(Long doctorId) {
        return DoctorMapper.toResponse(findDoctor(doctorId));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<DoctorResponse> list(String q, Pageable pageable) {
        String query = q == null ? "" : q.trim();
        Page<Doctor> page = doctorReadRepo.search(query, pageable);
        return PageResponse.from(page, page.getContent().stream().map(DoctorMapper::toResponse).toList());
    }

    private Doctor findDoctor(Long doctorId) {
        return doctorReadRepo.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private String normalizedEmail(DoctorDetailsRequest req) {
        return req.getEmail().trim().toLowerCase();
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
    private User buildDoctorUser(String tempPassword) {
        User user = new User();
        user.setPasswordHash(encoder.encode(tempPassword));
        user.setRole(Role.DOCTOR);
        user.setActive(true);
        user.setMustChangePassword(true);
        return user;
    }

    private void applyDetails(Doctor doctor, DoctorDetailsRequest req) {
        doctor.setSpecialization(findSpecialization(req.getSpecializationId()));
        doctor.setQualification(req.getQualification());
        doctor.setExperienceYears(req.getExperienceYears() == null ? null : req.getExperienceYears().shortValue());

        User user = doctor.getUser();
        user.setFullName(req.getFullName().trim());
        user.setEmail(normalizedEmail(req));
        user.setPhone(req.getPhone());
    }
}
