package com.example.java_app.security;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.example.java_app.service.impl.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class JWTFilter extends OncePerRequestFilter {

    @Autowired
    private JWTUtil jwtUtil;

    // ✅ ĐÚNG TÊN CLASS BẠN ĐANG CÓ
    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    /* ================= PUBLIC API ================= */
    private boolean isPublicApi(HttpServletRequest request) {
        String path = request.getRequestURI();
        // ❌ KHÔNG cho cart AI là public nữa
        if (path.startsWith("/api/public/ai/context/cart")) {
            return false;
        }
        return path.startsWith("/api/public/")
                || path.equals("/api/admin/login")
                || path.equals("/api/login")
                || path.startsWith("/swagger-ui")
                || path.startsWith("/v3/api-docs")
                || path.startsWith("/api/reviews/product/")
                || path.startsWith("/api/reviews/image/")
                || path.equals("/error");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        if (isPublicApi(request)) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"error\":\"Missing Authorization token\"}");
            return;
        }

        try {
            String token = authHeader.substring(7);
            DecodedJWT jwt = jwtUtil.verify(token);

            String email = jwt.getSubject();

            List<String> roles = jwt.getClaim("roles").asList(String.class);
            if (roles == null || roles.isEmpty()) {
                roles = List.of("ROLE_USER");
            }

            var authorities = roles.stream()
                    .map(SimpleGrantedAuthority::new)
                    .collect(Collectors.toList());

            // ✅ LOAD UserDetails để @AuthenticationPrincipal không null
            UserDetails userDetails = userDetailsService.loadUserByUsername(email);

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    userDetails, // ✅ principal là UserDetails
                    null,
                    authorities);

            SecurityContextHolder.getContext().setAuthentication(authentication);

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"error\":\"Invalid or expired JWT\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
