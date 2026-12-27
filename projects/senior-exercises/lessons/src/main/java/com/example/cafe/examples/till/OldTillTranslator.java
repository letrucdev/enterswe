package com.example.cafe.examples.till;

import com.example.cafe.examples.till.DrinkSold.Drink;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.Optional;

/** The anticorruption layer: the only class that knows both languages. */
class OldTillTranslator {

    // #region translate
    private static final String VOIDED = "9";
    private static final DateTimeFormatter TILL_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Map<String, Drink> DRINKS =
            Map.of("CF01", Drink.ESPRESSO, "CF02", Drink.LATTE, "TR01", Drink.TEA);

    /** A voided sale never happened for us, so it has no counterpart. */
    Optional<DrinkSold> translate(OldTillSale sale) {
        if (VOIDED.equals(sale.tt())) {
            return Optional.empty();
        }
        Drink drink = DRINKS.get(sale.maHang());
        if (drink == null) {
            throw new UnknownTillCodeException(sale.maHang());
        }
        return Optional.of(
                new DrinkSold(drink, Integer.parseInt(sale.sl()), LocalDate.parse(sale.ngay(), TILL_DATE)));
    }
    // #endregion translate
}
