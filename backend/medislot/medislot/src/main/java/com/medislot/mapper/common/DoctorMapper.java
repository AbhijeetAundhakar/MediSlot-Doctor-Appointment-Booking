package com.medislot.mapper.common;

import com.medislot.dto.common.DoctorResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.User;

public class DoctorMapper {

    private DoctorMapper() {
    }

    public static DoctorResponse toResponse(Doctor doctor) {
        User user = doctor.getUser();
        DoctorResponse response = new DoctorResponse();
        response.setId(doctor.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setSpecializationId(doctor.getSpecialization().getId());
        response.setSpecialization(doctor.getSpecialization().getName());
        response.setQualification(doctor.getQualification());
        response.setExperienceYears(doctor.getExperienceYears() == null ? null : doctor.getExperienceYears().intValue());
        response.setActive(user.isActive());
        return response;
    }
}
