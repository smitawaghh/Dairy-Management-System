package com.smita.dairy.ratecard;

import com.smita.dairy.common.security.CustomUserDetailsService;
import com.smita.dairy.common.security.SecurityConfig;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Verifies the {@code hasRole("ADMIN")} rule on {@code /api/v1/rate-cards/**}
 * in {@link SecurityConfig} — the same rule that separates what the
 * admin_demo and operator_demo accounts (see V10__seed_demo_users.sql) can
 * reach. An OPERATOR-authorized JWT must be rejected by Spring Security
 * itself, before RateCardController ever runs.
 */
@WebMvcTest(RateCardController.class)
@Import(SecurityConfig.class)
@TestPropertySource(
        properties = {
                "app.jwt.secret=test-jwt-secret-for-security-tests-1234567890",
                "app.jwt.expiration-minutes=120"
        }
)
class RateCardSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private RateCardService rateCardService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void shouldAllowAdminToAccessRateCards() throws Exception {

        when(rateCardService.getAllRateCards())
                .thenReturn(List.of());

        mockMvc.perform(
                get("/api/v1/rate-cards")
                        .with(
                                jwt().authorities(
                                        new SimpleGrantedAuthority("ROLE_ADMIN")
                                )
                        )
        )
        .andExpect(
                status().isOk()
        );
    }

    @Test
    void shouldRejectOperatorFromRateCards() throws Exception {

        mockMvc.perform(
                get("/api/v1/rate-cards")
                        .with(
                                jwt().authorities(
                                        new SimpleGrantedAuthority("ROLE_OPERATOR")
                                )
                        )
        )
        .andExpect(
                status().isForbidden()
        );
    }

    @Test
    void shouldRejectAnonymousFromRateCards() throws Exception {

        mockMvc.perform(
                get("/api/v1/rate-cards")
        )
        .andExpect(
                status().isUnauthorized()
        );
    }
}
