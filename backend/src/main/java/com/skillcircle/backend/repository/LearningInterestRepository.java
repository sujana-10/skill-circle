package com.skillcircle.backend.repository;

import com.skillcircle.backend.entity.LearningInterest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface LearningInterestRepository extends JpaRepository<LearningInterest, Long> {

    List<LearningInterest> findByUserId(Long userId);

    List<LearningInterest> findByUserIdIn(Collection<Long> userIds);

    @Modifying(flushAutomatically = true)
    @Query("delete from LearningInterest li where li.user.id = :userId")
    void deleteAllForUser(@Param("userId") Long userId);
}