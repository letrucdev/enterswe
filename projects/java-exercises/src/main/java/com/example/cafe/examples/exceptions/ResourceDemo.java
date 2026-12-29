package com.example.cafe.examples.exceptions;

public class ResourceDemo {

    // #region main
    static class Machine implements AutoCloseable {
        Machine() { System.out.println("Machine on"); }
        @Override
        public void close() { System.out.println("Machine off"); }
    }

    public static void main(String[] args) {
        try (Machine machine = new Machine()) {
            System.out.println("Making coffee");
            throw new IllegalStateException("Out of water");
        } catch (IllegalStateException exception) {
            System.out.println(exception.getMessage());
        }
    }
    // #endregion main
}
