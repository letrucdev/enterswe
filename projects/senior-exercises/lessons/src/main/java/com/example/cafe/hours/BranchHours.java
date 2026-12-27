package com.example.cafe.hours;

import java.time.LocalTime;

record BranchHours(LocalTime opensAt, LocalTime closesAt) {
}
