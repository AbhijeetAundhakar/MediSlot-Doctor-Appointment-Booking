package com.medislot.repository.admin;

import com.medislot.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface AdminPatientReadRepository extends Repository<Patient, Long> {

    @EntityGraph(attributePaths = {"user"})
    @Query("""
            select p from Patient p
            where :q = ''
               or lower(p.user.fullName) like lower(concat('%', :q, '%'))
               or lower(p.user.email) like lower(concat('%', :q, '%'))
               or p.user.phone like concat('%', :q, '%')
            """)
    Page<Patient> search(@Param("q") String q, Pageable pageable);

    long count();
}
