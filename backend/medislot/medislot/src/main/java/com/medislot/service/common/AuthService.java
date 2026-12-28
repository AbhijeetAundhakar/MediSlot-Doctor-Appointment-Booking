package com.medislot.service.common;

import com.medislot.dto.common.AuthResponse;
import com.medislot.dto.common.LoginRequest;
import com.medislot.dto.common.MessageResponse;
import com.medislot.dto.common.RegisterRequest;
import com.medislot.dto.common.UserResponse;

public interface AuthService {
    MessageResponse register(RegisterRequest req);
    AuthResponse login(LoginRequest req);
    UserResponse me(Long userId);
}
