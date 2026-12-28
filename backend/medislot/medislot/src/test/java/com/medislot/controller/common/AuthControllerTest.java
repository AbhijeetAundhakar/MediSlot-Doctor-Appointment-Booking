package com.medislot.controller.common;

import com.medislot.dto.common.MessageResponse;
import com.medislot.security.JsonErrorWriter;
import com.medislot.security.JwtService;
import com.medislot.security.RestAccessDeniedHandler;
import com.medislot.security.RestAuthenticationEntryPoint;
import com.medislot.security.SecurityConfig;
import com.medislot.service.common.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, JwtService.class, JsonErrorWriter.class,
        RestAuthenticationEntryPoint.class, RestAccessDeniedHandler.class})
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @MockitoBean private AuthService authService;

    @Test
    void shouldAllowRegistrationWithoutLogin() throws Exception {
        acceptRegistration();

        register("""
                {"fullName":"Anita Sharma","email":"anita@test.com","password":"Password123"}""")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Patient registered successfully"));
    }

    @Test
    void shouldIgnoreRoleInRequest() throws Exception {
        acceptRegistration();

        register("""
                {"fullName":"Anita Sharma","email":"anita@test.com","password":"Password123","role":"ADMIN"}""")
                .andExpect(status().isCreated());
    }

    @Test
    void shouldReturnFieldErrorsForInvalidRequest() throws Exception {
        register("""
                {"fullName":" ","email":"wrong","password":"abc","phone":"12","dateOfBirth":"2999-01-01"}""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists())
                .andExpect(jsonPath("$.fieldErrors.phone").exists())
                .andExpect(jsonPath("$.fieldErrors.dateOfBirth").exists());

        verifyNoInteractions(authService);
    }

    @Test
    void shouldRejectUnknownGender() throws Exception {
        register("""
                {"fullName":"Anita Sharma","email":"anita@test.com","password":"Password123","gender":"UNKNOWN"}""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed request body"));
    }

    private void acceptRegistration() {
        when(authService.register(any())).thenReturn(new MessageResponse("Patient registered successfully"));
    }

    private ResultActions register(String body) throws Exception {
        return mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
