package com.example.cafe.signing;

import java.util.Map;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Keys shared with the delivery partner.
 *
 * @param active the key for new signatures
 * @param keys all keys that are still accepted, by name
 */
@ConfigurationProperties("cafe.signing")
record SigningKeys(String active, Map<String, String> keys) {

    // #region check
    /** A wrong name must stop the start, not the first call at night. */
    SigningKeys {
        if (!keys.containsKey(active)) {
            throw new IllegalArgumentException("No key named " + active);
        }
    }
    // #endregion check

    /** Records print all their fields. These must never reach a log. */
    @Override
    public String toString() {
        return "SigningKeys[active=" + active + ", keys=" + keys.keySet() + "]";
    }
}
