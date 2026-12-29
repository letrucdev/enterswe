package com.example.cafe.examples.containers;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.TestcontainersConfiguration;
import com.example.cafe.examples.tag.Tag;
import com.example.cafe.examples.tag.TagRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import(TestcontainersConfiguration.class)
class RollbackIT {

    @Autowired
    private TagRepository tags;

    // #region rollback
    @Test
    void savesOneTag() {
        tags.save(new Tag("nóng"));
        assertThat(tags.count()).isEqualTo(1);
    }

    @Test
    void savesTheSameTagAgain() {
        tags.save(new Tag("nóng"));
        assertThat(tags.count()).isEqualTo(1);
    }
    // #endregion rollback
}
