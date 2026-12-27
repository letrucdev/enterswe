package com.example.cafe.delivery;

public class DistrictNotServedException extends RuntimeException {

    public DistrictNotServedException(String district) {
        super("No delivery to " + district);
    }
}
