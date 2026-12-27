package com.example.cafe.hours;

import java.time.LocalTime;

public record BranchHours(String branch, LocalTime opensAt, LocalTime closesAt) {
}
