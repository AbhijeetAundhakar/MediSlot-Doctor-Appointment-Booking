package com.medislot.service.admin.impl;

import com.medislot.dto.admin.PatientResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Patient;
import com.medislot.mapper.admin.PatientMapper;
import com.medislot.repository.admin.AdminPatientReadRepository;
import com.medislot.service.admin.AdminPatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminPatientServiceImpl implements AdminPatientService {

    private final AdminPatientReadRepository patientReadRepo;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<PatientResponse> list(String q, Pageable pageable) {
        String query = q == null ? "" : q.trim();
        Page<Patient> page = patientReadRepo.search(query, pageable);
        return PageResponse.from(page, page.getContent().stream().map(PatientMapper::toResponse).toList());
    }
}
