package com.example.cafe.examples.exceptions;

public class ResourceDemo {

    // #region main
    static class Machine implements AutoCloseable {
        Machine() { System.out.println("Bật máy"); }
        @Override
        public void close() { System.out.println("Tắt máy"); }
    }

    public static void main(String[] args) {
        try (Machine machine = new Machine()) {
            System.out.println("Pha cà phê");
            throw new IllegalStateException("Hết nước");
        } catch (IllegalStateException exception) {
            System.out.println(exception.getMessage());
        }
    }
    // #endregion main
}
