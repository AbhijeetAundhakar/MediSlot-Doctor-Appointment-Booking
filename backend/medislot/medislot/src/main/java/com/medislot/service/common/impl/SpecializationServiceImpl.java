package com.medislot.service.common.impl;

import com.medislot.dto.common.SpecializationResponse;
import com.medislot.repository.common.SpecializationRepository;
import com.medislot.service.common.SpecializationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SpecializationServiceImpl implements SpecializationService {

    private final SpecializationRepository specializationRepo;

    @Override
    @Transactional(readOnly = true)
    public List<SpecializationResponse> list() {
        return specializationRepo.findAllByOrderByNameAsc().stream()
                .map(item -> new SpecializationResponse(item.getId(), item.getName()))
                .toList();
    }
}
