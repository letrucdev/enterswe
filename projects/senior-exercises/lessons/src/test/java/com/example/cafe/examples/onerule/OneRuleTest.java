package com.example.cafe.examples.onerule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.Test;

class OneRuleTest {

    // #region rule
    private final JavaClasses classes = new ClassFileImporter().importPackages("com.example.cafe.examples.onerule");

    private final ArchRule rule = noClasses().that().resideInAPackage("..kitchen..")
            .should().dependOnClassesThat().resideInAPackage("..cashdesk..");
    // #endregion rule

    @Test
    void theRuleFindsTheKitchenThatAsksTheCashDesk() {
        assertThatThrownBy(() -> rule.check(classes))
                .isInstanceOf(AssertionError.class)
                .hasMessageContaining("Kitchen.mayStart(java.lang.String)")
                .hasMessageContaining("CashDesk.isPaid(java.lang.String)");
    }
}
