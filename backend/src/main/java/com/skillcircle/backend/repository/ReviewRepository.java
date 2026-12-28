package com.skillcircle.backend.repository;

import com.skillcircle.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsBySessionIdAndReviewerId(Long sessionId, Long reviewerId);

    List<Review> findByReviewerId(Long reviewerId);

    // reviews where the skill's owner was the person being rated
    @Query("select r from Review r join r.skill s " +
            "where s.id = :skillId and r.reviewee.id = s.owner.id " +
            "order by r.createdAt desc")
    List<Review> findForSkill(@Param("skillId") Long skillId);

    @Query("select avg(r.rating) from Review r join r.skill s " +
            "where s.id = :skillId and r.reviewee.id = s.owner.id")
    Double averageRatingForSkill(@Param("skillId") Long skillId);

    @Query("select count(r) from Review r join r.skill s " +
            "where s.id = :skillId and r.reviewee.id = s.owner.id")
    long countForSkill(@Param("skillId") Long skillId);
}