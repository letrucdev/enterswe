package com.example.cafe.hours;

interface Branches {

    void save(String name, BranchHours hours);

    BranchHours of(String name);
}
