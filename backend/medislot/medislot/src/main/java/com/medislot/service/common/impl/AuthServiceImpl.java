package com.medislot.service.common.impl;

import com.medislot.dto.common.AuthResponse;
import com.medislot.dto.common.LoginRequest;
import com.medislot.dto.common.UserResponse;
import com.medislot.entity.Admin;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.User;
import com.medislot.repository.common.AdminRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.PatientRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.security.JwtService;
import com.medislot.service.common.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final String INVALID_LOGIN = "Invalid email or password";
    private static final String INVALID_SESSION = "Your session is no longer valid. Please log in again";

    private final UserRepository userRepo;
    private final AdminRepository adminRepo;
    private final DoctorRepository doctorRepo;
    private final PatientRepository patientRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(req.getEmail().trim().toLowerCase())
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
