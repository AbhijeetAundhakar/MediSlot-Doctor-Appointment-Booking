package com.medislot.service.common.impl;

import com.medislot.dto.common.AuthResponse;
import com.medislot.dto.common.LoginRequest;
import com.medislot.dto.common.MessageResponse;
import com.medislot.dto.common.RegisterRequest;
import com.medislot.dto.common.UserResponse;
import com.medislot.entity.Admin;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.User;
import com.medislot.entity.enums.Role;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.DuplicateResourceException;
import com.medislot.repository.common.AdminRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.PatientRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.security.JwtService;
import com.medislot.service.common.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final String INVALID_LOGIN = "Invalid email or password";
    private static final String INVALID_SESSION = "Your session is no longer valid. Please log in again";
    private static final String EMAIL_TAKEN = "This email is already registered";
    private static final int MAX_PASSWORD_BYTES = 72;

    private final UserRepository userRepo;
    private final AdminRepository adminRepo;
    private final DoctorRepository doctorRepo;
    private final PatientRepository patientRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    @Override
    @Transactional
    public MessageResponse register(RegisterRequest req) {
        String email = normalizeEmail(req.getEmail());
        ensureEmailNotRegistered(email);
        ensurePasswordCanBeHashed(req.getPassword());

        User user = saveNewUser(buildPatientUser(req, email));
        patientRepo.save(buildPatientProfile(req, user));

        return new MessageResponse("Patient registered successfully");
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(normalizeEmail(req.getEmail()))
                .filter(u -> encoder.matches(req.getPassword(), u.getPasswordHash()))
                .orElseThrow(() -> new BadCredentialsException(INVALID_LOGIN));

        if (!user.isActive()) {
            throw new DisabledException("Your account is deactivated. Please contact the hospital");
        }

        String token = jwtService.generate(user, profileId(user));
        return new AuthResponse(token, UserResponse.from(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse me(Long userId) {
        return userRepo.findById(userId)
                .filter(User::isActive)
                .map(UserResponse::from)
                .orElseThrow(() -> new BadCredentialsException(INVALID_SESSION));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private void ensureEmailNotRegistered(String email) {
        if (userRepo.existsByEmail(email)) {
            throw new DuplicateResourceException(EMAIL_TAKEN);
        }
    }

    /** BCrypt accepts 72 bytes, and accented letters or emoji take more than one byte each. */
    private void ensurePasswordCanBeHashed(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            throw new BusinessRuleException("Password is too long. Please use a shorter one");
        }
    }

    private User buildPatientUser(RegisterRequest req, String email) {
        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(req.getPhone());
        user.setPasswordHash(encoder.encode(req.getPassword()));
        user.setRole(Role.PATIENT);
        user.setMustChangePassword(false);
        return user;
    }

    /** Two sign-ups with one email can both pass the first check, so the unique constraint decides. */
    private User saveNewUser(User user) {
        try {
            return userRepo.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException(EMAIL_TAKEN);
        }
    }

    private Patient buildPatientProfile(RegisterRequest req, User user) {
        Patient patient = new Patient();
        patient.setUser(user);
        patient.setDateOfBirth(req.getDateOfBirth());
        patient.setGender(req.getGender());
        return patient;
    }

    private Long profileId(User user) {
        Optional<Long> id = switch (user.getRole()) {
            case ADMIN -> adminRepo.findByUserId(user.getId()).map(Admin::getId);
            case DOCTOR -> doctorRepo.findByUserId(user.getId()).map(Doctor::getId);
            case PATIENT -> patientRepo.findByUserId(user.getId()).map(Patient::getId);
        };
        return id.orElseThrow(() ->
                new IllegalStateException("User " + user.getId() + " has no " + user.getRole() + " profile"));
    }
}
