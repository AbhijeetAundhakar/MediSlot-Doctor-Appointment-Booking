package com.medislot.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.booking")
public class AppProperties {

    private int maxDaysAhead = 30;
    private int maxPendingPerPatient = 3;
    private int cancelCutoffHours = 2;
    private String clinicZone = "Asia/Kolkata";

    public int getMaxDaysAhead() {
        return maxDaysAhead;
    }

    public void setMaxDaysAhead(int maxDaysAhead) {
        this.maxDaysAhead = maxDaysAhead;
    }

    public int getMaxPendingPerPatient() {
        return maxPendingPerPatient;
    }

    public void setMaxPendingPerPatient(int maxPendingPerPatient) {
        this.maxPendingPerPatient = maxPendingPerPatient;
    }

    public int getCancelCutoffHours() {
        return cancelCutoffHours;
    }

    public void setCancelCutoffHours(int cancelCutoffHours) {
        this.cancelCutoffHours = cancelCutoffHours;
    }

    public String getClinicZone() {
        return clinicZone;
    }

    public void setClinicZone(String clinicZone) {
        this.clinicZone = clinicZone;
    }
}
