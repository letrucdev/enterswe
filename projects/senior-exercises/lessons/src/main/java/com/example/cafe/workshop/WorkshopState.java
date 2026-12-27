package com.example.cafe.workshop;

/**
 * Booking a seat in the latte art workshop. The box with beans is sent last, because nobody can call a parcel back.
 */
enum WorkshopState {

    // #region states
    HOLDING_SEAT {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case SEAT_HELD -> new Step(CHARGING, Command.CHARGE);
                case NO_SEAT -> new Step(REJECTED, null);
                case TIMEOUT -> new Step(RELEASING_SEAT, Command.RELEASE_SEAT);
                default -> null;
            };
        }
    },
    CHARGING {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case CHARGED -> new Step(SENDING_BOX, Command.SEND_BOX);
                case DECLINED -> new Step(RELEASING_SEAT, Command.RELEASE_SEAT);
                case TIMEOUT -> new Step(REFUNDING, Command.REFUND);
                default -> null;
            };
        }
    },
    /** From here on there is no way back. A failure means trying again, never giving up. */
    SENDING_BOX {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case BOX_SENT -> new Step(BOOKED, null);
                case TIMEOUT -> new Step(SENDING_BOX, Command.SEND_BOX);
                default -> null;
            };
        }
    },
    REFUNDING {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case REFUNDED -> new Step(RELEASING_SEAT, Command.RELEASE_SEAT);
                case TIMEOUT -> new Step(REFUNDING, Command.REFUND);
                default -> null;
            };
        }
    },
    RELEASING_SEAT {
        @Override
        Step on(Answer answer) {
            return switch (answer) {
                case SEAT_RELEASED -> new Step(REJECTED, null);
                case TIMEOUT -> new Step(RELEASING_SEAT, Command.RELEASE_SEAT);
                default -> null;
            };
        }
    },
    // #endregion states
    BOOKED,
    REJECTED;

    /** Null when the answer changes nothing. */
    Step on(Answer answer) {
        return null;
    }

    record Step(WorkshopState next, Command command) {
    }

    enum Command {
        HOLD_SEAT,
        CHARGE,
        SEND_BOX,
        REFUND,
        RELEASE_SEAT
    }

    enum Answer {
        SEAT_HELD,
        NO_SEAT,
        CHARGED,
        DECLINED,
        BOX_SENT,
        REFUNDED,
        SEAT_RELEASED,
        TIMEOUT
    }
}
