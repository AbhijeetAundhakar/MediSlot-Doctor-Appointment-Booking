package com.medislot.dto.admin;

import jakarta.validation.constraints.NotNull;

public class StatusRequest {

    @NotNull
    private Boolean active;

    public StatusRequest() {
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
