package com.example.library.dto;

import com.example.library.domain.MemberStatus;
import jakarta.validation.constraints.NotNull;

public record MemberStatusRequest(@NotNull(message = "Trạng thái là bắt buộc") MemberStatus status) {
}
