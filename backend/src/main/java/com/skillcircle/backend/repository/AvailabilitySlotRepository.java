package com.skillcircle.backend.repository;

import com.skillcircle.backend.entity.AvailabilitySlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {

    List<AvailabilitySlot> findByUserId(Long userId);

    List<AvailabilitySlot> findByUserIdIn(Collection<Long> userIds);

    @Modifying(flushAutomatically = true)
    @Query("delete from AvailabilitySlot a where a.user.id = :userId")
    void deleteAllForUser(@Param("userId") Long userId);
}