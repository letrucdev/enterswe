package com.example.cafe.examples.classes;

public class MemberCard {

    // #region create
    private static final long DONG_PER_POINT = 10_000;

    private final String owner;
    private long points;

    public MemberCard(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }
        this.owner = owner.strip();
    }
    // #endregion create

    // #region pay
    public void pay(long amount) {
        points += amount / DONG_PER_POINT;
    }

    public long points() {
        return points;
    }

    @Override
    public String toString() {
        return owner + ": " + points + " points";
    }
    // #endregion pay

    public static void main(String[] args) {
        MemberCard card = new MemberCard(" An ");
        card.pay(55_000);
        System.out.println(card);
    }
}
