package com.example.onceonly;

/** Remembers the keys of handled requests. An application may bring its own. */
public interface SeenKeys {

    /** Returns false when the key was already taken. Only one of several callers at the same moment gets true. */
    boolean take(String key);

    /** Gives a key back, because its request failed and may be sent again. */
    void giveBack(String key);
}
