package com.example.cafe.examples.checking;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

public class ValidateDemo {

    // #region main
    public static void main(String[] args) {
        try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
            Validator validator = factory.getValidator();
            validator.validate(new TakeawayOrder("", 0)).forEach(violation ->
                    System.out.println(violation.getPropertyPath() + ": " + violation.getMessage()));
            System.out.println(validator.validate(new TakeawayOrder("Iced black coffee", 1)).size());
        }
    }
    // #endregion main
}
