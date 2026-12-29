package com.example.cafe.examples.threads;

class OneVirtualThread {

    // #region one
    public static void main(String[] args) throws InterruptedException {
        System.out.println("main: " + Thread.currentThread());
        Thread barista = Thread.startVirtualThread(() ->
                System.out.println("barista: " + Thread.currentThread()));
        barista.join();
    }
    // #endregion one
}
