package com.example.cafe.examples.jpabasics;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.lot.BeanLot;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class LotSpecsIT extends IntegrationTest {

    @Autowired
    private LotSearchRepository lots;

    @Test
    void conditionsCombine() {
        lots.saveAll(List.of(new BeanLot("Cau Dat", 1000), new BeanLot("Cau Dat", 200), new BeanLot("Buon Ho", 900)));

        // #region use
        var found = lots.findAll(LotSpecs.from("Cau Dat").and(LotSpecs.atLeast(500)));
        // #endregion use

        assertThat(found).extracting(BeanLot::getGrams).containsExactly(1000);
    }
}
