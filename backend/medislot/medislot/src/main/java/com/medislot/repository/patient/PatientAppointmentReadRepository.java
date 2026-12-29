package com.medislot.repository.patient;

import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalTime;

public interface PatientAppointmentReadRepository extends Repository<Appointment, Long> {

    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where a.patient.id = :patientId
              and (:status is null or a.status = :status)
            """)
    Page<Appointment> findOwnPage(@Param("patientId") Long patientId,
                                  @Param("status") AppointmentStatus status,
                                  Pageable pageable);

    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where a.patient.id = :patientId
              and a.status in (com.medislot.entity.enums.AppointmentStatus.PENDING,
                               com.medislot.entity.enums.AppointmentStatus.CONFIRMED)
              and (:status is null or a.status = :status)
              and (a.appointmentDate > :date or (a.appointmentDate = :date and a.startTime >= :time))
            """)
    Page<Appointment> findOwnActivePageFrom(@Param("patientId") Long patientId,
                                            @Param("status") AppointmentStatus status,
                                            @Param("date") LocalDate date,
                                            @Param("time") LocalTime time,
                                            Pageable pageable);
}
