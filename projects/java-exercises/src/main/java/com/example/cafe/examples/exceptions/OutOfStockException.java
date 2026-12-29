package com.example.cafe.examples.exceptions;

// #region exception
public class OutOfStockException extends RuntimeException {
    public OutOfStockException(String drink) {
        super("Hết món: " + drink);
    }
}
// #endregion exception
