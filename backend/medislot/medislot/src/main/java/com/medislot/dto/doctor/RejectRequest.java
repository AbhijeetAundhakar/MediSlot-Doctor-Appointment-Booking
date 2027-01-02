package com.medislot.dto.doctor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RejectRequest {

    @NotBlank(message = "Enter a remark for the patient")
    @Size(max = 255, message = "Remark must be at most 255 characters")
    private String remark;

    public RejectRequest() {
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
