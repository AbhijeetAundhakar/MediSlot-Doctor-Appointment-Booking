package com.medislot.security;

public class AuthUser {

    private Long userId;
    private String role;
    private Long profileId;

    public AuthUser() {
    }

    public AuthUser(Long userId, String role, Long profileId) {
        this.userId = userId;
        this.role = role;
        this.profileId = profileId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getProfileId() {
        return profileId;
    }

    public void setProfileId(Long profileId) {
        this.profileId = profileId;
    }
}
