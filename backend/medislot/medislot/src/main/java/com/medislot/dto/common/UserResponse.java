package com.medislot.dto.common;

import com.medislot.entity.User;
import com.medislot.entity.enums.Role;

public class UserResponse {

    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private boolean mustChangePassword;

    public UserResponse() {
    }

    public UserResponse(Long id, String fullName, String email, Role role, boolean mustChangePassword) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.mustChangePassword = mustChangePassword;
    }

    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.isMustChangePassword());
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isMustChangePassword() {
        return mustChangePassword;
    }

    public void setMustChangePassword(boolean mustChangePassword) {
        this.mustChangePassword = mustChangePassword;
    }
}
