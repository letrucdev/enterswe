package com.example.cafe.examples.collections;

// #region box
public class Box<T> {
    private final T item;

    public Box(T item) {
        this.item = item;
    }

    public T item() {
        return item;
    }
}
// #endregion box
