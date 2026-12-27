package com.example.delivery.system;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.time.Duration;
import java.util.List;

/**
 * A fixed address in front of changing instances, like a Service in Kubernetes. New connections go to the current
 * instances in turn. Open connections stay where they are.
 */
final class Route implements AutoCloseable {

    private final ServerSocket server = new ServerSocket(0, 200, InetAddress.getLoopbackAddress());
    private volatile List<Integer> targets = List.of();
    private volatile Duration delay = Duration.ZERO;
    private int next;

    Route() throws IOException {
        Thread.ofVirtual().start(this::accept);
    }

    int port() {
        return server.getLocalPort();
    }

    String url() {
        return "http://localhost:" + port();
    }

    void to(Integer... ports) {
        targets = List.of(ports);
    }

    /** Every piece of data from the instance waits this long. */
    void delayAnswers(Duration delay) {
        this.delay = delay;
    }

    private void accept() {
        while (!server.isClosed()) {
            try {
                Socket client = server.accept();
                Thread.ofVirtual().start(() -> connect(client));
            } catch (IOException ex) {
                // Closed.
            }
        }
    }

    private void connect(Socket client) {
        List<Integer> current = targets;
        if (current.isEmpty()) {
            closeQuietly(client);
            return;
        }
        int port = current.get(Math.floorMod(nextIndex(), current.size()));
        try {
            Socket instance = new Socket(InetAddress.getLoopbackAddress(), port);
            Thread.ofVirtual().start(() -> copy(client, instance, false));
            copy(instance, client, true);
        } catch (IOException ex) {
            closeQuietly(client);
        }
    }

    private synchronized int nextIndex() {
        return next++;
    }

    private void copy(Socket from, Socket to, boolean answers) {
        byte[] buffer = new byte[8192];
        try (from; to) {
            InputStream in = from.getInputStream();
            OutputStream out = to.getOutputStream();
            for (int read = in.read(buffer); read >= 0; read = in.read(buffer)) {
                if (answers) {
                    Thread.sleep(delay);
                }
                out.write(buffer, 0, read);
            }
        } catch (IOException ex) {
            // One side has gone. Closing both tells the other.
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private static void closeQuietly(Socket socket) {
        try {
            socket.close();
        } catch (IOException ex) {
            // Nothing left to do.
        }
    }

    @Override
    public void close() throws IOException {
        server.close();
    }
}
