package com.medislot.service.admin;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.admin.DoctorDetailsRequest;
import com.medislot.dto.admin.UpdateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.Specialization;
import com.medislot.entity.User;
import com.medislot.exception.DuplicateResourceException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.admin.AdminDoctorReadRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.SpecializationRepository;
import com.medislot.repository.common.UserRepository;
import com.medislot.service.admin.impl.AdminDoctorServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminDoctorServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Long SPECIALIZATION_ID = 2L;
    private static final String EMAIL = "rahul@medislot.com";
    private static final String TAKEN_EMAIL = "taken@medislot.com";

    @Mock private UserRepository userRepo;
    @Mock private DoctorRepository doctorRepo;
    @Mock private AdminDoctorReadRepository doctorReadRepo;
    @Mock private SpecializationRepository specializationRepo;
    @Mock private PasswordEncoder encoder;
    @InjectMocks private AdminDoctorServiceImpl doctorService;

    @Test
    void shouldCreateActiveDoctorWhoMustChangePassword() {
        CreateDoctorRequest req = withDetails(new CreateDoctorRequest(), EMAIL);
        req.setTempPassword("Temp1234");
        when(encoder.encode("Temp1234")).thenReturn("hash");
        when(specializationRepo.findById(SPECIALIZATION_ID)).thenReturn(Optional.of(new Specialization()));

        doctorService.create(req);

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepo).save(saved.capture());
        assertTrue(saved.getValue().isActive());
        assertTrue(saved.getValue().isMustChangePassword());
        assertEquals("hash", saved.getValue().getPasswordHash());
        assertEquals(EMAIL, saved.getValue().getEmail());
    }

    @Test
    void shouldUpdateDetailsAndKeepPassword() {
        Doctor doctor = existingDoctor();
        when(specializationRepo.findById(SPECIALIZATION_ID)).thenReturn(Optional.of(new Specialization()));

        DoctorResponse response = doctorService.update(DOCTOR_ID, withDetails(new UpdateDoctorRequest(), " RAHUL@medislot.com "));

        assertEquals("Dr. Rahul Mehta", response.getFullName());
        assertEquals(12, response.getExperienceYears());
        assertEquals("old-hash", doctor.getUser().getPasswordHash());
        verify(userRepo, never()).existsByEmail(any());
    }

    @Test
    void shouldRefuseEmailOfAnotherUser() {
        Doctor doctor = existingDoctor();
        when(userRepo.existsByEmail(TAKEN_EMAIL)).thenReturn(true);
        UpdateDoctorRequest req = withDetails(new UpdateDoctorRequest(), TAKEN_EMAIL);

        assertThrows(DuplicateResourceException.class, () -> doctorService.update(DOCTOR_ID, req));
        assertEquals(EMAIL, doctor.getUser().getEmail());
    }

    @Test
    void shouldDeactivateAndActivate() {
        Doctor doctor = existingDoctor();

        doctorService.setActive(DOCTOR_ID, false);
        assertFalse(doctor.getUser().isActive());

        doctorService.setActive(DOCTOR_ID, true);
        assertTrue(doctor.getUser().isActive());
    }

    @Test
    void shouldFailForUnknownDoctor() {
        when(doctorReadRepo.findById(DOCTOR_ID)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> doctorService.setActive(DOCTOR_ID, false));
    }

    private Doctor existingDoctor() {
        User user = new User();
        user.setEmail(EMAIL);
        user.setPasswordHash("old-hash");
        Doctor doctor = new Doctor();
        doctor.setId(DOCTOR_ID);
        doctor.setUser(user);
        when(doctorReadRepo.findById(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        return doctor;
    }

    private <T extends DoctorDetailsRequest> T withDetails(T req, String email) {
        req.setFullName(" Dr. Rahul Mehta ");
        req.setEmail(email);
        req.setSpecializationId(SPECIALIZATION_ID);
        req.setExperienceYears(12);
        return req;
    }
}
