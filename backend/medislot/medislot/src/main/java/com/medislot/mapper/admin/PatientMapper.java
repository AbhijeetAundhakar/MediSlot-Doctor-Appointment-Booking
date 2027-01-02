package com.medislot.mapper.admin;

import com.medislot.dto.admin.PatientResponse;
import com.medislot.entity.Patient;
import com.medislot.entity.User;

public class PatientMapper {

    private PatientMapper() {
    }

    public static PatientResponse toResponse(Patient patient) {
        User user = patient.getUser();
        PatientResponse response = new PatientResponse();
        response.setId(patient.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setDateOfBirth(patient.getDateOfBirth() == null ? null : patient.getDateOfBirth().toString());
        response.setGender(patient.getGender() == null ? null : patient.getGender().name());
        return response;
    }
}
