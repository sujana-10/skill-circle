package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.SessionCreateRequest;
import com.skillcircle.backend.dto.SessionResponse;
import com.skillcircle.backend.entity.SessionRequest;
import com.skillcircle.backend.entity.Skill;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.SessionStatus;
import com.skillcircle.backend.repository.SessionRepository;
import com.skillcircle.backend.repository.SkillRepository;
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
public class SessionService {

    @PersistenceContext
    private EntityManager entityManager;

    private final SessionRepository sessionRepository;
    private final SkillRepository skillRepository;
    private final UserRepository userRepository;
    private final CreditService creditService;

    public SessionService(SessionRepository sessionRepository,
                          SkillRepository skillRepository,
                          UserRepository userRepository,
                          CreditService creditService) {
        this.sessionRepository = sessionRepository;
        this.skillRepository = skillRepository;
        this.userRepository = userRepository;
        this.creditService = creditService;
    }

    @Transactional
    public SessionResponse create(String email, SessionCreateRequest request) {
        User learner = findUser(email);
        Skill skill = skillRepository.findById(request.skillId())
                .filter(Skill::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill not found"));

        User provider = skill.getOwner();
        if (provider.getId().equals(learner.getId())) {
            throw bad("You cannot request your own skill");
        }
        if (learner.getBalance() - learner.getReserved() < request.hours()) {
            throw bad("Not enough available credits");
        }

        SessionRequest session = new SessionRequest();
        session.setSkill(skill);
        session.setLearner(learner);
        session.setProvider(provider);
        session.setStartTime(request.startTime());
        session.setEndTime(request.startTime().plusHours(request.hours()));
        session.setHours(request.hours());
        session.setMessage(request.message());
        return toResponse(sessionRepository.save(session));
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> outgoing(String email) {
        User user = findUser(email);
        return sessionRepository.findByLearnerIdOrderByStartTimeDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> incoming(String email) {
        User user = findUser(email);
        return sessionRepository.findByProviderIdOrderByStartTimeDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public SessionResponse accept(Long id, String email) {
        SessionRequest session = findForUpdate(id);
        if (!session.getProvider().getEmail().equals(email)) {
            throw forbidden("Only the provider can accept this request");
        }
        requireStatus(session, SessionStatus.PENDING);
        if (session.getStartTime().isBefore(LocalDateTime.now())) {
            throw bad("This session time has already passed");
        }

        lockUsers(session.getLearner(), session.getProvider());

        boolean overlap = sessionRepository
                .existsByProviderIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
                        session.getProvider().getId(), SessionStatus.ACCEPTED,
                        session.getEndTime(), session.getStartTime());
        if (overlap) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "You already have an accepted session at that time");
        }

        creditService.reserve(session.getLearner(), session.getHours(),
                "Reserved for " + session.getSkill().getTitle());
        session.setStatus(SessionStatus.ACCEPTED);
        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public SessionResponse decline(Long id, String email) {
        SessionRequest session = findForUpdate(id);
        if (!session.getProvider().getEmail().equals(email)) {
            throw forbidden("Only the provider can decline this request");
        }
        requireStatus(session, SessionStatus.PENDING);
        session.setStatus(SessionStatus.DECLINED);
        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public SessionResponse cancel(Long id, String email) {
        SessionRequest session = findForUpdate(id);
        boolean isLearner = session.getLearner().getEmail().equals(email);
        boolean isProvider = session.getProvider().getEmail().equals(email);
        if (!isLearner && !isProvider) {
            throw forbidden("You are not part of this session");
        }

        if (session.getStatus() == SessionStatus.PENDING) {
            if (!isLearner) {
                throw bad("Only the learner can cancel a pending request. Decline it instead.");
            }
            session.setStatus(SessionStatus.CANCELLED);
        } else if (session.getStatus() == SessionStatus.ACCEPTED) {
            if (!LocalDateTime.now().isBefore(session.getStartTime())) {
                throw bad("A session that has already started cannot be cancelled");
            }
            lockUsers(session.getLearner(), session.getProvider());
            creditService.release(session.getLearner(), session.getHours(),
                    "Released: " + session.getSkill().getTitle() + " was cancelled");
            session.setStatus(SessionStatus.CANCELLED);
        } else {
            throw bad("This session can no longer be cancelled");
        }
        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public SessionResponse confirm(Long id, String email) {
        SessionRequest session = findForUpdate(id);
        requireStatus(session, SessionStatus.ACCEPTED);

        boolean isLearner = session.getLearner().getEmail().equals(email);
        boolean isProvider = session.getProvider().getEmail().equals(email);
        if (!isLearner && !isProvider) {
            throw forbidden("You are not part of this session");
        }
        if (LocalDateTime.now().isBefore(session.getStartTime())) {
            throw bad("You can confirm only after the session has started");
        }

        if (isLearner) session.setLearnerConfirmed(true);
        if (isProvider) session.setProviderConfirmed(true);

        if (session.isLearnerConfirmed() && session.isProviderConfirmed()) {
            lockUsers(session.getLearner(), session.getProvider());
            creditService.settle(session.getLearner(), session.getProvider(),
                    session.getHours(), "Session: " + session.getSkill().getTitle());
            session.setStatus(SessionStatus.COMPLETED);
        }
        return toResponse(sessionRepository.save(session));
    }

    // Loads the session and locks its row, so two people cannot change it at the same moment.
    private SessionRequest findForUpdate(Long id) {
        SessionRequest session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
        entityManager.refresh(session, LockModeType.PESSIMISTIC_WRITE);
        return session;
    }

    // Locks both users (lower id first, to avoid deadlocks) and re-reads their fresh balances.
    private void lockUsers(User a, User b) {
        User first = a.getId() < b.getId() ? a : b;
        User second = (first == a) ? b : a;
        entityManager.refresh(first, LockModeType.PESSIMISTIC_WRITE);
        entityManager.refresh(second, LockModeType.PESSIMISTIC_WRITE);
    }

    private void requireStatus(SessionRequest session, SessionStatus expected) {
        if (session.getStatus() != expected) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This session is " + session.getStatus().name().toLowerCase());
        }
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private ResponseStatusException forbidden(String message) {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, message);
    }

    private SessionResponse toResponse(SessionRequest s) {
        return new SessionResponse(
                s.getId(),
                s.getSkill().getId(),
                s.getSkill().getTitle(),
                s.getLearner().getId(),
                s.getLearner().getName(),
                s.getProvider().getId(),
                s.getProvider().getName(),
                s.getStartTime(),
                s.getEndTime(),
                s.getHours(),
                s.getStatus(),
                s.isLearnerConfirmed(),
                s.isProviderConfirmed(),
                s.getMessage()
        );
    }
}