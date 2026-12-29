package com.medislot.repository.admin;

import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface AdminAppointmentReadRepository extends Repository<Appointment, Long> {

    /** A null filter matches everything. PostgreSQL needs the cast to know the type of a null date. */
    @EntityGraph(attributePaths = {"doctor.user", "doctor.specialization", "patient.user"})
    @Query("""
            select a from Appointment a
            where (:status is null or a.status = :status)
              and (:doctorId is null or a.doctor.id = :doctorId)
              and (cast(:date as LocalDate) is null or a.appointmentDate = :date)
            """)
    Page<Appointment> findPage(@Param("status") AppointmentStatus status,
                               @Param("doctorId") Long doctorId,
                               @Param("date") LocalDate date,
                               Pageable pageable);

    long count();

    long countByStatus(AppointmentStatus status);
}
