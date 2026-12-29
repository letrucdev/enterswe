package com.example.cafe.examples.supplier;

/** The bean supplier sends codes. Only this class knows them. */
public class SupplierTranslator {

    enum BeanStock {
        IN_STOCK,
        SOLD_OUT
    }

    // #region translate
    static BeanStock translate(String theirCode) {
        return switch (theirCode) {
            case "A1" -> BeanStock.IN_STOCK;
            case "X9" -> BeanStock.SOLD_OUT;
            default -> throw new IllegalArgumentException("Mã lạ của nhà cung cấp: " + theirCode);
        };
    }

    public static void main(String[] args) {
        System.out.println(translate("X9"));
        System.out.println(translate("B7"));
    }
    // #endregion translate
}
