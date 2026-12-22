package com.medislot.repository.common;

import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    boolean existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
            Long doctorId, LocalDate appointmentDate, LocalTime startTime, AppointmentStatus status);

    long countByPatientIdAndStatus(Long patientId, AppointmentStatus status);

    @Query("""
            select a.startTime from Appointment a
            where a.doctor.id = :doctorId
              and a.appointmentDate = :date
              and a.status = :status
            """)
    List<LocalTime> findStartTimes(@Param("doctorId") Long doctorId,
                                  @Param("date") LocalDate date,
                                  @Param("status") AppointmentStatus status);
}
