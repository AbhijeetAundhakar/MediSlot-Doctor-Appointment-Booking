package com.medislot.service.common.impl;

import com.medislot.dto.common.RegisterRequest;
import com.medislot.entity.Patient;
import com.medislot.entity.User;
import com.medislot.entity.enums.Gender;
import com.medislot.entity.enums.Role;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.DuplicateResourceException;
import com.medislot.repository.common.AdminRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.PatientRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    private static final String EMAIL = "anita@test.com";
    private static final String PASSWORD = "Password123";

    @Mock private UserRepository userRepo;
    @Mock private AdminRepository adminRepo;
    @Mock private DoctorRepository doctorRepo;
    @Mock private PatientRepository patientRepo;
    @Mock private JwtService jwtService;

    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private AuthServiceImpl authService;

    @BeforeEach
    void createService() {
        authService = new AuthServiceImpl(userRepo, adminRepo, doctorRepo, patientRepo, encoder, jwtService);
    }

    @Test
    void shouldRegisterUserWithPatientRole() {
        User user = registerAndCaptureUser(validRequest());

        assertEquals(Role.PATIENT, user.getRole());
        assertTrue(user.isActive());
        assertFalse(user.isMustChangePassword());
    }

    @Test
    void shouldStoreHashedPasswordAndLowercaseEmail() {
        RegisterRequest request = validRequest();
        request.setEmail("Anita@Test.com");

        User user = registerAndCaptureUser(request);

        assertEquals(EMAIL, user.getEmail());
        assertTrue(encoder.matches(PASSWORD, user.getPasswordHash()));
    }

    @Test
    void shouldSavePatientProfileForNewUser() {
        User user = registerAndCaptureUser(validRequest());

        ArgumentCaptor<Patient> saved = ArgumentCaptor.forClass(Patient.class);
        verify(patientRepo).save(saved.capture());
        assertSame(user, saved.getValue().getUser());
        assertEquals(LocalDate.of(1998, 4, 12), saved.getValue().getDateOfBirth());
        assertEquals(Gender.FEMALE, saved.getValue().getGender());
    }

    @Test
    void shouldRejectAlreadyRegisteredEmail() {
        when(userRepo.existsByEmail(EMAIL)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(validRequest()));

        verify(userRepo, never()).saveAndFlush(any());
    }

    @Test
    void shouldRejectEmailRegisteredAtTheSameTime() {
        when(userRepo.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("uq_users_email"));

        assertThrows(DuplicateResourceException.class, () -> authService.register(validRequest()));

        verify(patientRepo, never()).save(any());
    }

    @Test
    void shouldRejectPasswordTooLongToHash() {
        RegisterRequest request = validRequest();
        request.setPassword("a1" + "\u00e9".repeat(39));

        assertThrows(BusinessRuleException.class, () -> authService.register(request));
    }

    private User registerAndCaptureUser(RegisterRequest request) {
        when(userRepo.saveAndFlush(any())).thenAnswer(call -> call.getArgument(0));

        authService.register(request);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepo).saveAndFlush(saved.capture());
        return saved.getValue();
    }

    private RegisterRequest validRequest() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Anita Sharma");
        request.setEmail(EMAIL);
        request.setPassword(PASSWORD);
        request.setPhone("9876543210");
        request.setDateOfBirth(LocalDate.of(1998, 4, 12));
        request.setGender(Gender.FEMALE);
        return request;
    }
}
