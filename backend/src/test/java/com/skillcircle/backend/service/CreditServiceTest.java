package com.skillcircle.backend.service;

import com.skillcircle.backend.entity.CreditTransaction;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.TransactionType;
import com.skillcircle.backend.repository.CreditTransactionRepository;
import com.skillcircle.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

class CreditServiceTest {

    private CreditTransactionRepository transactionRepository;
    private CreditService creditService;

    @BeforeEach
    void setUp() {
        UserRepository userRepository = mock(UserRepository.class);
        transactionRepository = mock(CreditTransactionRepository.class);
        creditService = new CreditService(userRepository, transactionRepository);
    }

    private User userWith(int balance, int reserved) {
        User user = new User();
        user.setBalance(balance);
        user.setReserved(reserved);
        return user;
    }

    private List<CreditTransaction> savedTransactions(int expectedCount) {
        ArgumentCaptor<CreditTransaction> captor = ArgumentCaptor.forClass(CreditTransaction.class);
        verify(transactionRepository, times(expectedCount)).save(captor.capture());
        return captor.getAllValues();
    }

    @Test
    void signupBonusAddsFiveCreditsAndWritesLedgerEntry() {
        User user = userWith(0, 0);

        creditService.grantSignupBonus(user);

        assertThat(user.getBalance()).isEqualTo(5);
        CreditTransaction entry = savedTransactions(1).get(0);
        assertThat(entry.getType()).isEqualTo(TransactionType.SIGNUP_BONUS);
        assertThat(entry.getAmount()).isEqualTo(5);
    }

    @Test
    void reserveHoldsCreditsWithoutChangingTotalBalance() {
        User learner = userWith(5, 0);

        creditService.reserve(learner, 2, "test");

        assertThat(learner.getReserved()).isEqualTo(2);
        assertThat(learner.getBalance()).isEqualTo(5);
        CreditTransaction entry = savedTransactions(1).get(0);
        assertThat(entry.getType()).isEqualTo(TransactionType.RESERVE);
        assertThat(entry.getAmount()).isEqualTo(2);
    }

    @Test
    void reserveAllowsSpendingExactlyTheAvailableCredits() {
        User learner = userWith(3, 1);

        creditService.reserve(learner, 2, "test");

        assertThat(learner.getReserved()).isEqualTo(3);
    }

    @Test
    void reserveFailsWhenNotEnoughAvailableCredits() {
        User learner = userWith(5, 4);

        assertThatThrownBy(() -> creditService.reserve(learner, 2, "test"))
                .isInstanceOf(ResponseStatusException.class);

        assertThat(learner.getReserved()).isEqualTo(4);
        verify(transactionRepository, never()).save(any());
    }

    @Test
    void releaseGivesReservedCreditsBack() {
        User learner = userWith(5, 3);

        creditService.release(learner, 2, "test");

        assertThat(learner.getReserved()).isEqualTo(1);
        assertThat(learner.getBalance()).isEqualTo(5);
        CreditTransaction entry = savedTransactions(1).get(0);
        assertThat(entry.getType()).isEqualTo(TransactionType.RELEASE);
    }

    @Test
    void settleMovesCreditsFromLearnerToProviderAndKeepsTotalConstant() {
        User learner = userWith(5, 2);
        User provider = userWith(5, 0);
        int totalBefore = learner.getBalance() + provider.getBalance();

        creditService.settle(learner, provider, 2, "test");

        assertThat(learner.getBalance()).isEqualTo(3);
        assertThat(learner.getReserved()).isEqualTo(0);
        assertThat(provider.getBalance()).isEqualTo(7);
        assertThat(learner.getBalance() + provider.getBalance()).isEqualTo(totalBefore);

        List<CreditTransaction> entries = savedTransactions(2);
        assertThat(entries.get(0).getType()).isEqualTo(TransactionType.TRANSFER_OUT);
        assertThat(entries.get(1).getType()).isEqualTo(TransactionType.TRANSFER_IN);
    }
}