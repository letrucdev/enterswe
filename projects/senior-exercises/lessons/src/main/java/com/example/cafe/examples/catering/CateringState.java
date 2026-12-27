package com.example.cafe.examples.catering;

/** Every state knows the answers it expects. All other answers are late or repeated and change nothing. */
enum CateringState {

    // #region forward
    RESERVING_KITCHEN(true) {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case KITCHEN_RESERVED -> new Step(TAKING_DEPOSIT, Command.TAKE_DEPOSIT);
                case KITCHEN_FULL -> new Step(REJECTED, null);
                // Nobody knows whether the kitchen reserved something, so it is told to release it.
                case TIMEOUT -> new Step(RELEASING_KITCHEN, Command.RELEASE_KITCHEN);
                default -> null;
            };
        }
    },
    TAKING_DEPOSIT(true) {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case DEPOSIT_TAKEN -> new Step(BOOKING_VAN, Command.BOOK_VAN);
                case DEPOSIT_DECLINED -> new Step(RELEASING_KITCHEN, Command.RELEASE_KITCHEN);
                case TIMEOUT -> new Step(RETURNING_DEPOSIT, Command.RETURN_DEPOSIT);
                default -> null;
            };
        }
    },
    BOOKING_VAN(true) {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case VAN_BOOKED -> new Step(CONFIRMED, null);
                case NO_VAN -> new Step(RETURNING_DEPOSIT, Command.RETURN_DEPOSIT);
                case TIMEOUT -> new Step(CANCELLING_VAN, Command.CANCEL_VAN);
                default -> null;
            };
        }
    },
    // #endregion forward

    // #region backward
    /** The way back has no time limit: it is repeated until it works. */
    CANCELLING_VAN(false) {
        @Override
        Step on(Answer answer) {
            return answer == Answer.VAN_CANCELLED ? new Step(RETURNING_DEPOSIT, Command.RETURN_DEPOSIT) : null;
        }
    },
    RETURNING_DEPOSIT(false) {
        @Override
        Step on(Answer answer) {
            return answer == Answer.DEPOSIT_RETURNED ? new Step(RELEASING_KITCHEN, Command.RELEASE_KITCHEN) : null;
        }
    },
    RELEASING_KITCHEN(false) {
        @Override
        Step on(Answer answer) {
            return answer == Answer.KITCHEN_RELEASED ? new Step(REJECTED, null) : null;
        }
    },
    // #endregion backward
    CONFIRMED(false),
    REJECTED(false);

    final boolean limited;

    CateringState(boolean limited) {
        this.limited = limited;
    }

    /** Null when the answer changes nothing. */
    Step on(Answer answer) {
        return null;
    }

    record Step(CateringState next, Command command) {
    }

    enum Command {
        RESERVE_KITCHEN,
        TAKE_DEPOSIT,
        BOOK_VAN,
        CANCEL_VAN,
        RETURN_DEPOSIT,
        RELEASE_KITCHEN
    }

    enum Answer {
        KITCHEN_RESERVED,
        KITCHEN_FULL,
        DEPOSIT_TAKEN,
        DEPOSIT_DECLINED,
        VAN_BOOKED,
        NO_VAN,
        VAN_CANCELLED,
        DEPOSIT_RETURNED,
        KITCHEN_RELEASED,
        TIMEOUT
    }
}
