package com.medislot.repository.common;

import com.medislot.entity.Doctor;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByUserId(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from Doctor d where d.id = :id")
    Optional<Doctor> findByIdForUpdate(@Param("id") Long id);

    @EntityGraph(attributePaths = {"user", "specialization"})
    @Query("""
            select d from Doctor d
            where d.user.active = true
              and (:specializationId is null or d.specialization.id = :specializationId)
            """)
    Page<Doctor> findActivePage(@Param("specializationId") Long specializationId, Pageable pageable);

    @EntityGraph(attributePaths = {"user", "specialization"})
    @Query("""
            select d from Doctor d
            where d.id = :id and d.user.active = true
            """)
    Optional<Doctor> findActiveById(@Param("id") Long id);
}
