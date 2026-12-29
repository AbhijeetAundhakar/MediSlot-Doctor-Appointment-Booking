package com.medislot.dto.admin;

import com.medislot.util.ValidationPatterns;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CreateDoctorRequest extends DoctorDetailsRequest {

    @NotBlank
    @Size(min = 8, max = 72)
    @Pattern(regexp = ValidationPatterns.PASSWORD, message = ValidationPatterns.PASSWORD_MESSAGE)
    private String tempPassword;

    public CreateDoctorRequest() {
    }

    public String getTempPassword() {
        return tempPassword;
    }

    public void setTempPassword(String tempPassword) {
        this.tempPassword = tempPassword;
    }
}
