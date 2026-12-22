package com.medislot.exception;

public class SlotAlreadyBookedException extends RuntimeException {

    public SlotAlreadyBookedException() {
        super("This slot has just been booked. Please choose another time");
    }
}
