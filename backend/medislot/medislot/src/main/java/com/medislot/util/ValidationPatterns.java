package com.medislot.util;

public final class ValidationPatterns {

    public static final String PASSWORD = "^(?=.*[A-Za-z])(?=.*\\d).{8,72}$";
    public static final String PASSWORD_MESSAGE = "At least 8 characters with a letter and a digit";
    public static final String PHONE = "^[0-9+]{10,15}$";
    public static final String PHONE_MESSAGE = "Phone must be 10 to 15 digits";

    private ValidationPatterns() {
    }
}
