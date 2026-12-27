package com.example.cafe;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.belongToAnyOf;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAPackage;
import static com.tngtech.archunit.base.DescribedPredicate.not;

import com.example.cafe.examples.sales.SaleClosed;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;

class ArchitectureTest {

    private final JavaClasses classes =
            new ClassFileImporter().withImportOption(new ImportOption.DoNotIncludeTests()).importPackages("com.example.cafe");

    // #region rule
    /** ADR 1: the report can become a service one day, because it knows only one event. */
    @Test
    void theReportKnowsOnlyTheEventOfASale() {
        noClasses().that().resideInAPackage("..examples.report..")
                .should().dependOnClassesThat(
                        resideInAPackage("..examples.sales..").and(not(belongToAnyOf(SaleClosed.class))))
                .because("ADR 1 keeps the report separable")
                .check(classes);
    }

    @Test
    void salesDoNotKnowTheReport() {
        noClasses().that().resideInAPackage("..examples.sales..")
                .should().dependOnClassesThat().resideInAPackage("..examples.report..")
                .check(classes);
    }
    // #endregion rule
}
