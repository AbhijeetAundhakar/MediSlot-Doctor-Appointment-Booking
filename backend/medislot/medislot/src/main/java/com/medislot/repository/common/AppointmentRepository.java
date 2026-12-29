package com.medislot.repository.common;

import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Appointment a where a.id = :id")
    Optional<Appointment> findByIdForUpdate(@Param("id") Long id);

    boolean existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
            Long doctorId, LocalDate appointmentDate, LocalTime startTime, AppointmentStatus status);

    boolean existsByPatientIdAndAppointmentDateAndStartTimeAndStatus(
            Long patientId, LocalDate appointmentDate, LocalTime startTime, AppointmentStatus status);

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

    /** Raises the version by hand because a bulk update skips the optimistic lock. */
    @Modifying(flushAutomatically = true)
    @Query("""
            update Appointment a
            set a.status = com.medislot.entity.enums.AppointmentStatus.REJECTED,
                a.doctorRemark = 'Slot was given to another patient',
                a.version = a.version + 1
            where a.doctor.id = :doctorId
              and a.appointmentDate = :date
              and a.startTime = :startTime
              and a.status = com.medislot.entity.enums.AppointmentStatus.PENDING
              and a.id <> :approvedId
            """)
    void rejectOtherPending(@Param("doctorId") Long doctorId,
                            @Param("date") LocalDate date,
                            @Param("startTime") LocalTime startTime,
                            @Param("approvedId") Long approvedId);
}
