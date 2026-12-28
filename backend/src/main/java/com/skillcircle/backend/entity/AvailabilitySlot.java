package com.skillcircle.backend.entity;

import com.skillcircle.backend.enums.DayPart;
import jakarta.persistence.*;

import java.time.DayOfWeek;

@Entity
@Table(name = "availability_slots",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "day_of_week", "day_part"}))
public class AvailabilitySlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", nullable = false, length = 15)
    private DayOfWeek dayOfWeek;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_part", nullable = false, length = 15)
    private DayPart dayPart;

    public AvailabilitySlot() {
    }

    public AvailabilitySlot(User user, DayOfWeek dayOfWeek, DayPart dayPart) {
        this.user = user;
        this.dayOfWeek = dayOfWeek;
        this.dayPart = dayPart;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public DayOfWeek getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public DayPart getDayPart() { return dayPart; }
    public void setDayPart(DayPart dayPart) { this.dayPart = dayPart; }
}