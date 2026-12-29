package com.example.cafe.examples.firstsaga;

/** One step of a saga as a state machine. */
public enum DepositState {

    // #region state
    WAITING,
    TAKEN,
    GIVING_BACK;

    DepositState on(String answer) {
        if (this != WAITING) {
            return this;
        }
        return switch (answer) {
            case "DEPOSIT_TAKEN" -> TAKEN;
            case "TIMEOUT" -> GIVING_BACK;
            default -> this;
        };
    }
    // #endregion state

    // #region main
    public static void main(String[] args) {
        System.out.println(WAITING.on("DEPOSIT_TAKEN"));
        System.out.println(WAITING.on("TIMEOUT"));
        System.out.println(WAITING.on("TIMEOUT").on("DEPOSIT_TAKEN"));
    }
    // #endregion main
}
