package com.medislot.service.common;

import com.medislot.dto.common.AuthResponse;
import com.medislot.dto.common.LoginRequest;
import com.medislot.dto.common.UserResponse;

public interface AuthService {
    AuthResponse login(LoginRequest req);
    UserResponse me(Long userId);
}
