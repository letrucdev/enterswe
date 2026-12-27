package com.example.delivery.system;

import com.example.delivery.system.Client.Answer;
import com.example.delivery.test.TestIssuer;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;

/** Customers and couriers who keep working while the test changes the system under them. */
final class Traffic implements AutoCloseable {

    private static final int PAUSE_MILLIS = 100;
    /** Slow enough for the couriers to keep up, so no queue is left at the end. */
    private static final int CUSTOMER_PAUSE_MILLIS = 400;
    private static final int UNAVAILABLE = 503;

    private final TestIssuer issuer;
    private final Client client;
    private final List<Thread> customers = new ArrayList<>();
    private final List<Thread> couriers = new ArrayList<>();
    private volatile boolean ordering = true;
    private volatile boolean delivering = true;

    /** Codes the system promised to deliver. None of them may be lost. */
    final Queue<String> placed = new ConcurrentLinkedQueue<>();
    final Queue<String> customerProblems = new ConcurrentLinkedQueue<>();
    final Queue<String> courierProblems = new ConcurrentLinkedQueue<>();
    final AtomicInteger customerRequests = new AtomicInteger();
    /** Answers "try again in a moment", which only couriers may see. */
    final AtomicInteger courierPauses = new AtomicInteger();

    Traffic(TestIssuer issuer, Client client) {
        this.issuer = issuer;
        this.client = client;
    }

    void start(int customerCount, int courierCount) {
        for (int i = 0; i < courierCount; i++) {
            String courier = "courier" + i;
            couriers.add(Thread.ofVirtual().start(() -> deliver(courier)));
        }
        for (int i = 0; i < customerCount; i++) {
            String customer = "customer" + i;
            customers.add(Thread.ofVirtual().start(() -> order(customer)));
        }
    }

    void stopOrdering() throws InterruptedException {
        ordering = false;
        for (Thread customer : customers) {
            customer.join();
        }
    }

    private void order(String customer) {
        while (ordering) {
            try {
                Answer answer = expect(201, client.place(issuer.token(customer), "HOAN_KIEM"));
                if (answer != null) {
                    String code = answer.read("$.code");
                    placed.add(code);
                    expect(200, client.get("/api/v1/wallet", issuer.token(customer)));
                    Thread.sleep(PAUSE_MILLIS);
                    // Up to a few seconds after the switch the copy may not know the newest codes yet.
                    expect(200, trackWithPatience(code));
                }
                Thread.sleep(CUSTOMER_PAUSE_MILLIS);
            } catch (Exception ex) {
                customerProblems.add(ex.toString());
            }
        }
    }

    private Answer trackWithPatience(String code) throws Exception {
        Answer answer = client.get("/api/v1/tracking/" + code, null);
        for (int i = 0; i < 50 && answer.status() == 404; i++) {
            Thread.sleep(PAUSE_MILLIS);
            answer = client.get("/api/v1/tracking/" + code, null);
        }
        return answer;
    }

    private Answer expect(int status, Answer answer) {
        customerRequests.incrementAndGet();
        if (answer.status() != status) {
            customerProblems.add(answer.status() + " " + answer.body());
            return null;
        }
        return answer;
    }

    private void deliver(String courier) {
        String me = "/api/v1/couriers/me";
        boolean onShift = false;
        while (delivering) {
            try {
                String token = issuer.token(courier, "COURIER");
                if (!onShift) {
                    onShift = accept(client.put(me + "/shift", token,
                            "{\"name\": \"%s\", \"zone\": \"HOAN_KIEM\"}".formatted(courier)));
                }
                accept(client.put(me + "/location", token, "{\"latitude\": 21.03, \"longitude\": 105.85}"));
                Answer job = client.get(me + "/job", token);
                if (accept(job) && job.status() == 200) {
                    Object id = job.read("$.deliveryId");
                    if (job.read("$.status").equals("ASSIGNED")) {
                        accept(client.post(me + "/jobs/" + id + "/pick-up", token, ""));
                    }
                    accept(client.post(me + "/jobs/" + id + "/deliver", token, ""));
                }
                Thread.sleep(PAUSE_MILLIS);
            } catch (Exception ex) {
                courierProblems.add(ex.toString());
            }
        }
    }

    private boolean accept(Answer answer) {
        if (answer.status() == UNAVAILABLE) {
            courierPauses.incrementAndGet();
            return false;
        }
        if (answer.status() >= 400) {
            courierProblems.add(answer.status() + " " + answer.body());
            return false;
        }
        return true;
    }

    @Override
    public void close() throws InterruptedException {
        stopOrdering();
        delivering = false;
        for (Thread courier : couriers) {
            courier.join();
        }
    }
}
