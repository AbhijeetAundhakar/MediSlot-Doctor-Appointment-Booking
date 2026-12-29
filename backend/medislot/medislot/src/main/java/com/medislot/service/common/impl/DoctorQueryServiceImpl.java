package com.medislot.service.common.impl;

import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Doctor;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.common.DoctorMapper;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.common.DoctorQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DoctorQueryServiceImpl implements DoctorQueryService {

    private final DoctorRepository doctorRepo;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<DoctorResponse> listActive(Long specializationId, Pageable pageable) {
        Page<Doctor> page = doctorRepo.findActivePage(specializationId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(DoctorMapper::toResponse).toList());
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorResponse getActiveById(Long id) {
        Doctor doctor = doctorRepo.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        return DoctorMapper.toResponse(doctor);
    }
}
