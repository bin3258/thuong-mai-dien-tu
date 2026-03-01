package com.example.java_app.config;

import com.example.java_app.security.JWTFilter;
import com.example.java_app.service.impl.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private JWTFilter jwtFilter;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    /*
     * =================================================
     * SECURITY FILTER CHAIN
     * =================================================
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth

                        /* ===== CORS PREFLIGHT ===== */
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        /* ===== PUBLIC API ===== */
                        .requestMatchers(
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/error",
                                "/api/public/**",
                                "/api/login",
                                "/api/register/**",
                                "/api/admin/login",
                                "/api/public/ai/context/products")
                        .permitAll()

                        /* ===== USER ===== */
                        // JWT chứa ROLE_USER hoặc ROLE_ADMIN
                        .requestMatchers("/api/cart/**", "/api/users/**")
                        .hasAnyAuthority("ROLE_USER", "ROLE_ADMIN")
                        .requestMatchers("/api/orders/me/**").authenticated()
                        // ===== AI CART CONTEXT (JWT REQUIRED) =====
                        .requestMatchers("/api/public/ai/context/cart/**")
                        .authenticated()
                        .requestMatchers("/api/reviews/product/**").permitAll()
                        .requestMatchers("/api/reviews/image/**").permitAll()
                        .requestMatchers("/api/reviews/**").hasAuthority("ROLE_USER")
                        /* ===== ADMIN ===== */
                        // JWT phải chứa ROLE_ADMIN
                        /* ===== ADMIN ===== */
                        .requestMatchers("/api/users/**", "/api/admin/**")
                        .hasAuthority("ROLE_ADMIN")

                        .anyRequest().authenticated())
                .authenticationProvider(daoAuthenticationProvider())
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /*
     * =================================================
     * AUTH PROVIDER (LOGIN)
     * =================================================
     */
    @Bean
    public DaoAuthenticationProvider daoAuthenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    /*
     * =================================================
     * PASSWORD ENCODER
     * =================================================
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /*
     * =================================================
     * AUTHENTICATION MANAGER
     * =================================================
     */
    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /*
     * =================================================
     * CORS CONFIG
     * =================================================
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
