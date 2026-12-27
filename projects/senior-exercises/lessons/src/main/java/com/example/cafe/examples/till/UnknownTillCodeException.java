package com.example.cafe.examples.till;

class UnknownTillCodeException extends RuntimeException {

    UnknownTillCodeException(String code) {
        super("The till sent a code nobody mapped: " + code);
    }
}
