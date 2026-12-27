package com.example.cafe.partner;

/** The message of the delivery partner, in the words of the partner. */
record PartnerPickup(String orderRef, int statusCode, Rider rider, long etaEpochSeconds) {

    record Rider(String fullName, String msisdn) {
    }
}
