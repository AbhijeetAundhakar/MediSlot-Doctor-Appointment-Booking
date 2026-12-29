package com.medislot.repository.admin;

import com.medislot.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AdminDoctorReadRepository extends Repository<Doctor, Long> {

    @EntityGraph(attributePaths = {"user", "specialization"})
    @Query("""
            select d from Doctor d
            where (:q is null or :q = ''
                or lower(d.user.fullName) like lower(concat('%', :q, '%'))
                or lower(d.user.email) like lower(concat('%', :q, '%')))
            """)
    Page<Doctor> search(@Param("q") String q, Pageable pageable);

    @EntityGraph(attributePaths = {"user", "specialization"})
    Optional<Doctor> findById(Long id);

    long count();
}
