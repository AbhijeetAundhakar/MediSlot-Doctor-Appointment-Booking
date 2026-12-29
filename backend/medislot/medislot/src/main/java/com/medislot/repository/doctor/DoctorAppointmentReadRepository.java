package com.medislot.repository.doctor;

import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface DoctorAppointmentReadRepository extends Repository<Appointment, Long> {

    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where a.doctor.id = :doctorId
              and (:status is null or a.status = :status)
            """)
    Page<Appointment> findOwnPage(@Param("doctorId") Long doctorId,
                                  @Param("status") AppointmentStatus status,
                                  Pageable pageable);

    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where a.doctor.id = :doctorId
              and (:status is null or a.status = :status)
              and a.appointmentDate > :date
            """)
    Page<Appointment> findOwnPageAfter(@Param("doctorId") Long doctorId,
                                       @Param("status") AppointmentStatus status,
                                       @Param("date") LocalDate date,
                                       Pageable pageable);

    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where a.doctor.id = :doctorId
              and a.status = :status
              and a.appointmentDate = :date
            order by a.startTime
            """)
    List<Appointment> findOwnByDate(@Param("doctorId") Long doctorId,
                                    @Param("status") AppointmentStatus status,
                                    @Param("date") LocalDate date);

    long countByDoctorIdAndStatus(Long doctorId, AppointmentStatus status);

    long countByDoctorIdAndStatusAndAppointmentDate(Long doctorId, AppointmentStatus status, LocalDate date);

    long countByDoctorIdAndStatusAndAppointmentDateAfter(Long doctorId, AppointmentStatus status, LocalDate date);
}
