package com.smita.dairy.auth;

import com.smita.dairy.auth.dto.LoginRequest;
import com.smita.dairy.auth.dto.LoginResponse;
import com.smita.dairy.auth.exception.InvalidCredentialsException;
import com.smita.dairy.common.security.JwtService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Exercises the login orchestration in {@link AuthServiceImpl} — the same
 * code path both the normal login form and the "Demo Access" buttons on the
 * frontend go through for admin_demo / operator_demo (see
 * V10__seed_demo_users.sql). No shortcuts: AuthenticationManager still does
 * the real BCrypt check via CustomUserDetailsService in production; here it
 * is mocked so the test stays a fast unit test, same as the project's other
 * *ServiceImplTest classes.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AuthServiceImpl authService;

    private LoginRequest request;

    @BeforeEach
    void setUp() {
        request = new LoginRequest();
    }

    @Test
    void shouldLoginAdminDemoSuccessfully() {

        request.setUsername("admin_demo");
        request.setPassword("DemoAdmin@2026");

        AppUser adminUser = new AppUser();
        adminUser.setUsername("admin_demo");
        adminUser.setRole(UserRole.ADMIN);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        "admin_demo",
                        "DemoAdmin@2026",
                        List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                );

        when(authenticationManager.authenticate(any()))
                .thenReturn(authentication);

        when(userRepository.findByUsername("admin_demo"))
                .thenReturn(Optional.of(adminUser));

        when(jwtService.generateToken(authentication))
                .thenReturn("mock-jwt-admin");

        LoginResponse response = authService.login(request);

        assertEquals("mock-jwt-admin", response.getToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals("admin_demo", response.getUsername());
        assertEquals("ADMIN", response.getRole());
    }

    @Test
    void shouldLoginOperatorDemoSuccessfully() {

        request.setUsername("operator_demo");
        request.setPassword("DemoOperator@2026");

        AppUser operatorUser = new AppUser();
        operatorUser.setUsername("operator_demo");
        operatorUser.setRole(UserRole.OPERATOR);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        "operator_demo",
                        "DemoOperator@2026",
                        List.of(new SimpleGrantedAuthority("ROLE_OPERATOR"))
                );

        when(authenticationManager.authenticate(any()))
                .thenReturn(authentication);

        when(userRepository.findByUsername("operator_demo"))
                .thenReturn(Optional.of(operatorUser));

        when(jwtService.generateToken(authentication))
                .thenReturn("mock-jwt-operator");

        LoginResponse response = authService.login(request);

        assertEquals("mock-jwt-operator", response.getToken());
        assertEquals("operator_demo", response.getUsername());
        assertEquals("OPERATOR", response.getRole());
    }

    @Test
    void shouldRejectWrongPassword() {

        request.setUsername("admin_demo");
        request.setPassword("wrong-password");

        when(authenticationManager.authenticate(any()))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );
    }
}
