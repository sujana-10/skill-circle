package com.skillcircle.backend.repository;

import com.skillcircle.backend.entity.SessionRequest;
import com.skillcircle.backend.enums.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface SessionRepository extends JpaRepository<SessionRequest, Long> {

    List<SessionRequest> findByLearnerIdOrderByStartTimeDesc(Long learnerId);

    List<SessionRequest> findByProviderIdOrderByStartTimeDesc(Long providerId);

    // true if the provider already has a session in this status that overlaps [start, end)
    boolean existsByProviderIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
            Long providerId, SessionStatus status, LocalDateTime end, LocalDateTime start);
}