package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.CreditSummary;
import com.skillcircle.backend.dto.TransactionResponse;
import com.skillcircle.backend.entity.CreditTransaction;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.TransactionType;
import com.skillcircle.backend.repository.CreditTransactionRepository;
import com.skillcircle.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CreditService {

    public static final int SIGNUP_BONUS = 5;

    private final UserRepository userRepository;
    private final CreditTransactionRepository transactionRepository;

    public CreditService(UserRepository userRepository,
                         CreditTransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public void grantSignupBonus(User user) {
        user.setBalance(user.getBalance() + SIGNUP_BONUS);
        userRepository.save(user);
        transactionRepository.save(new CreditTransaction(
                user, TransactionType.SIGNUP_BONUS, SIGNUP_BONUS, "Welcome bonus"));
    }

    // Holds credits for an accepted session. Total balance stays the same.
    @Transactional
    public void reserve(User learner, int hours, String description) {
        int available = learner.getBalance() - learner.getReserved();
        if (available < hours) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "The learner does not have enough available credits");
        }
        learner.setReserved(learner.getReserved() + hours);
        userRepository.save(learner);
        transactionRepository.save(new CreditTransaction(
                learner, TransactionType.RESERVE, hours, description));
    }

    // Gives reserved credits back to the learner's available credits.
    @Transactional
    public void release(User learner, int hours, String description) {
        learner.setReserved(learner.getReserved() - hours);
        userRepository.save(learner);
        transactionRepository.save(new CreditTransaction(
                learner, TransactionType.RELEASE, hours, description));
    }

    // Moves the reserved credits from learner to provider.
    @Transactional
    public void settle(User learner, User provider, int hours, String description) {
        learner.setReserved(learner.getReserved() - hours);
        learner.setBalance(learner.getBalance() - hours);
        provider.setBalance(provider.getBalance() + hours);
        userRepository.save(learner);
        userRepository.save(provider);
        transactionRepository.save(new CreditTransaction(
                learner, TransactionType.TRANSFER_OUT, hours, description));
        transactionRepository.save(new CreditTransaction(
                provider, TransactionType.TRANSFER_IN, hours, description));
    }

    @Transactional(readOnly = true)
    public CreditSummary summary(String email) {
        User user = findUser(email);
        return new CreditSummary(
                user.getBalance(),
                user.getReserved(),
                user.getBalance() - user.getReserved());
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> history(String email) {
        User user = findUser(email);
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(t -> new TransactionResponse(
                        t.getId(), t.getType(), t.getAmount(), t.getDescription(), t.getCreatedAt()))
                .toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}