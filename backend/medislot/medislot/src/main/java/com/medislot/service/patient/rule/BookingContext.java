package com.medislot.service.patient.rule;

import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;

import java.time.LocalDate;
import java.time.LocalTime;

public class BookingContext {

    private final Patient patient;
    private final Doctor doctor;
    private final LocalDate date;
    private final LocalTime startTime;

    public BookingContext(Patient patient, Doctor doctor, LocalDate date, LocalTime startTime) {
        this.patient = patient;
        this.doctor = doctor;
        this.date = date;
        this.startTime = startTime;
    }

    public Patient getPatient() {
        return patient;
    }

    public Doctor getDoctor() {
        return doctor;
    }

    public LocalDate getDate() {
        return date;
    }

    public LocalTime getStartTime() {
        return startTime;
    }
}
