package com.example.cafe.examples.tab;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class TabService {

    private final TabRepository tabs;

    TabService(TabRepository tabs) {
        this.tabs = tabs;
    }

    // #region close
    /** Loads, asks the aggregate, saves. The rules are in the aggregate, and save() publishes its events. */
    @Transactional
    public Money close(Long id) {
        Tab tab = tabs.findById(id).orElseThrow();
        tab.close();
        tabs.save(tab);
        return tab.total();
    }
    // #endregion close
}
