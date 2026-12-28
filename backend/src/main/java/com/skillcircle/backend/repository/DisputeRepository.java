package com.skillcircle.backend.repository;

import com.skillcircle.backend.entity.Dispute;
import com.skillcircle.backend.enums.DisputeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DisputeRepository extends JpaRepository<Dispute, Long> {

    List<Dispute> findByStatusOrderByCreatedAtAsc(DisputeStatus status);

    @Query("select d from Dispute d " +
            "where d.session.learner.id = :userId or d.session.provider.id = :userId " +
            "order by d.createdAt desc")
    List<Dispute> findForUser(@Param("userId") Long userId);
}