package com.example.cafe.examples.menuimport;

import com.example.cafe.examples.topping.Topping;
import com.example.cafe.examples.topping.ToppingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class ToppingImport {

    private static final long PRICE = 5000;

    private final ToppingRepository toppings;
    private final TransactionTemplate transaction;

    public ToppingImport(ToppingRepository toppings, TransactionTemplate transaction) {
        this.toppings = toppings;
        this.transaction = transaction;
    }

    // #region pair
    public void addPairWithoutTransaction(String first, String second) {
        toppings.save(new Topping(first, PRICE));
        toppings.save(new Topping(second, PRICE));
    }

    @Transactional
    public void addPair(String first, String second) {
        toppings.save(new Topping(first, PRICE));
        toppings.save(new Topping(second, PRICE));
    }
    // #endregion pair

    // #region checked
    @Transactional
    public void addThenThrowChecked(String name) throws SupplierClosedException {
        toppings.save(new Topping(name, PRICE));
        throw new SupplierClosedException();
    }
    // #endregion checked

    // #region swallow
    @Transactional
    public void addThenSwallow(String name) {
        try {
            toppings.save(new Topping(name, PRICE));
            throw new IllegalStateException("Hết hàng");
        } catch (IllegalStateException ex) {
            // Swallowed: the proxy never sees it.
        }
    }
    // #endregion swallow

    // #region self
    public void addPairThroughThis(String first, String second) {
        this.addPair(first, second);
    }
    // #endregion self

    // #region template
    public void addPairWithTemplate(String first, String second) {
        transaction.executeWithoutResult(status -> {
            toppings.save(new Topping(first, PRICE));
            toppings.save(new Topping(second, PRICE));
        });
    }
    // #endregion template
}
