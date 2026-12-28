package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.DisputeRequest;
import com.skillcircle.backend.dto.DisputeResolveRequest;
import com.skillcircle.backend.dto.DisputeResponse;
import com.skillcircle.backend.entity.Dispute;
import com.skillcircle.backend.entity.SessionRequest;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.DisputeResolution;
import com.skillcircle.backend.enums.DisputeStatus;
import com.skillcircle.backend.enums.SessionStatus;
import com.skillcircle.backend.repository.DisputeRepository;
import com.skillcircle.backend.repository.SessionRepository;
import com.skillcircle.backend.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DisputeService {

    @PersistenceContext
    private EntityManager entityManager;

    private final DisputeRepository disputeRepository;
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final CreditService creditService;

    public DisputeService(DisputeRepository disputeRepository,
                          SessionRepository sessionRepository,
                          UserRepository userRepository,
                          CreditService creditService) {
        this.disputeRepository = disputeRepository;
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.creditService = creditService;
    }

    @Transactional
    public DisputeResponse raise(String email, DisputeRequest request) {
        User user = findUser(email);
        SessionRequest session = sessionRepository.findById(request.sessionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
        entityManager.refresh(session, LockModeType.PESSIMISTIC_WRITE);

        boolean isLearner = session.getLearner().getId().equals(user.getId());
        boolean isProvider = session.getProvider().getId().equals(user.getId());
        if (!isLearner && !isProvider) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not part of this session");
        }
        if (session.getStatus() != SessionStatus.ACCEPTED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Only accepted sessions can be disputed");
        }
        if (LocalDateTime.now().isBefore(session.getStartTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "You can report a problem only after the session has started");
        }

        session.setStatus(SessionStatus.DISPUTED);
        sessionRepository.save(session);

        Dispute dispute = new Dispute();
        dispute.setSession(session);
        dispute.setRaisedBy(user);
        dispute.setReason(request.reason().trim());
        return toResponse(disputeRepository.save(dispute));
    }

    @Transactional(readOnly = true)
    public List<DisputeResponse> mine(String email) {
        User user = findUser(email);
        return disputeRepository.findForUser(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<DisputeResponse> openDisputes() {
        return disputeRepository.findByStatusOrderByCreatedAtAsc(DisputeStatus.OPEN)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public DisputeResponse resolve(Long id, String adminEmail, DisputeResolveRequest request) {
        User admin = findUser(adminEmail);

        Dispute dispute = disputeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dispute not found"));
        entityManager.refresh(dispute, LockModeType.PESSIMISTIC_WRITE);
        if (dispute.getStatus() != DisputeStatus.OPEN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This dispute is already resolved");
        }

        SessionRequest session = dispute.getSession();
        entityManager.refresh(session, LockModeType.PESSIMISTIC_WRITE);

        User learner = session.getLearner();
        User provider = session.getProvider();
        if (admin.getId().equals(learner.getId()) || admin.getId().equals(provider.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You cannot resolve a dispute in your own session");
        }

        lockUsers(learner, provider);

        if (request.resolution() == DisputeResolution.REFUND_LEARNER) {
            creditService.release(learner, session.getHours(),
                    "Refunded after dispute: " + session.getSkill().getTitle());
            session.setStatus(SessionStatus.CANCELLED);
        } else {
            creditService.settle(learner, provider, session.getHours(),
                    "Provider paid after dispute: " + session.getSkill().getTitle());
            session.setStatus(SessionStatus.COMPLETED);
        }
        sessionRepository.save(session);

        dispute.setStatus(DisputeStatus.RESOLVED);
        dispute.setResolution(request.resolution());
        dispute.setAdminNote(request.adminNote());
        dispute.setResolvedBy(admin);
        dispute.setResolvedAt(LocalDateTime.now());
        return toResponse(disputeRepository.save(dispute));
    }

    // Locks both users (lower id first, to avoid deadlocks) and re-reads their fresh balances.
    private void lockUsers(User a, User b) {
        User first = a.getId() < b.getId() ? a : b;
        User second = (first == a) ? b : a;
        entityManager.refresh(first, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(second, LockModeType.PESSIMISTIC_WRITE);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private DisputeResponse toResponse(Dispute d) {
        SessionRequest s = d.getSession();
        return new DisputeResponse(
                d.getId(),
                s.getId(),
                s.getSkill().getTitle(),
                s.getLearner().getName(),
                s.getProvider().getName(),
                s.getHours(),
                d.getRaisedBy().getName(),
                d.getReason(),
                d.getStatus(),
                d.getResolution(),
                d.getAdminNote(),
                d.getCreatedAt(),
                d.getResolvedAt()
        );
    }
}