package com.vaultapi.backend.security.jwt;

import com.vaultapi.backend.security.user.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(

            HttpServletRequest request,

            HttpServletResponse response,

            FilterChain filterChain

    ) throws ServletException, IOException {

        System.out.println("JWT FILTER");
        System.out.println(request.getRequestURI());

        String path = request.getServletPath();

        /*
         * Public Gateway
         * /v1/**
         * uses API Keys
         * not JWT
         */
        if (path.startsWith("/v1")) {

            filterChain.doFilter(

                    request,

                    response

            );

            return;

        }

        final String authHeader =

                request.getHeader(

                        HttpHeaders.AUTHORIZATION

                );

        System.out.println(authHeader);

        if (

                authHeader == null ||

                        !authHeader.startsWith(

                                "Bearer "

                        )

        ) {

            filterChain.doFilter(

                    request,

                    response

            );

            return;

        }

        String jwt =

                authHeader.substring(

                        7

                );

        String username;

        try {

            username =

                    jwtService.extractUsername(

                            jwt

                    );

        }

        catch (Exception ex) {

            filterChain.doFilter(

                    request,

                    response

            );

            return;

        }

        if (

                username != null &&

                        SecurityContextHolder

                                .getContext()

                                .getAuthentication()

                                == null

        ) {

            UserDetails userDetails =

                    userDetailsService

                            .loadUserByUsername(

                                    username

                            );

            if (

                    jwtService.isTokenValid(

                            jwt,

                            userDetails

                    )

            ) {

                UsernamePasswordAuthenticationToken authToken =

                        new UsernamePasswordAuthenticationToken(

                                userDetails,

                                null,

                                userDetails.getAuthorities()

                        );

                authToken.setDetails(

                        new WebAuthenticationDetailsSource()

                                .buildDetails(

                                        request

                                )

                );

                SecurityContextHolder

                        .getContext()

                        .setAuthentication(

                                authToken

                        );

            }

        }

        filterChain.doFilter(

                request,

                response

        );

    }

}