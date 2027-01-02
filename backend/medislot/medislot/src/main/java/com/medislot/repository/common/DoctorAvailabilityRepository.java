package com.medislot.repository.common;

import com.medislot.entity.DoctorAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalTime;
import java.util.List;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, Long> {

    List<DoctorAvailability> findByDoctorIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(Long doctorId);

    List<DoctorAvailability> findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTime(Long doctorId, Short dayOfWeek);

    boolean existsByIdAndDoctorId(Long id, Long doctorId);

    @Query("""
            select count(a) from DoctorAvailability a
            where a.doctor.id = :doctorId
              and a.dayOfWeek = :dayOfWeek
              and a.active = true
              and a.startTime < :endTime
              and a.endTime > :startTime
              and (:excludeId is null or a.id <> :excludeId)
            """)
    long countOverlaps(@Param("doctorId") Long doctorId,
                       @Param("dayOfWeek") Short dayOfWeek,
                       @Param("startTime") LocalTime startTime,
                       @Param("endTime") LocalTime endTime,
                       @Param("excludeId") Long excludeId);
}
