package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.DayPart;

import java.time.DayOfWeek;

public record SlotDto(DayOfWeek day, DayPart part) {
}