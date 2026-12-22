package com.medislot.mapper.common;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.entity.Appointment;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;

import java.time.format.DateTimeFormatter;

public class AppointmentMapper {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private AppointmentMapper() {
    }

    public static AppointmentResponse toResponse(Appointment appointment) {
        Doctor doctor = appointment.getDoctor();
        Patient patient = appointment.getPatient();

        AppointmentResponse.DoctorSummary doctorSummary = new AppointmentResponse.DoctorSummary();
        doctorSummary.setId(doctor.getId());
        doctorSummary.setFullName(doctor.getUser().getFullName());
        doctorSummary.setSpecialization(doctor.getSpecialization().getName());

        AppointmentResponse.PatientSummary patientSummary = new AppointmentResponse.PatientSummary();
        patientSummary.setId(patient.getId());
        patientSummary.setFullName(patient.getUser().getFullName());
        patientSummary.setPhone(patient.getUser().getPhone());

        AppointmentResponse response = new AppointmentResponse();
        response.setId(appointment.getId());
        response.setDoctor(doctorSummary);
        response.setPatient(patientSummary);
        response.setAppointmentDate(appointment.getAppointmentDate().toString());
        response.setStartTime(appointment.getStartTime().format(TIME));
        response.setEndTime(appointment.getEndTime().format(TIME));
        response.setReason(appointment.getReason());
        response.setStatus(appointment.getStatus().name());
        response.setDoctorRemark(appointment.getDoctorRemark());
        response.setCreatedAt(appointment.getCreatedAt() == null ? null : appointment.getCreatedAt().toString());
        return response;
    }
}
