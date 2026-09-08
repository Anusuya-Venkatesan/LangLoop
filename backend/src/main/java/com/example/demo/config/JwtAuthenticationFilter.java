// // package com.example.demo.config;

// // import com.example.demo.service.SystemUserDetailsService;
// // import jakarta.servlet.FilterChain;
// // import jakarta.servlet.ServletException;
// // import jakarta.servlet.http.HttpServletRequest;
// // import jakarta.servlet.http.HttpServletResponse;
// // import org.springframework.beans.factory.annotation.Autowired;
// // import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
// // import org.springframework.security.core.context.SecurityContextHolder;
// // import org.springframework.security.core.userdetails.UserDetails;
// // import org.springframework.stereotype.Component;
// // import org.springframework.web.filter.OncePerRequestFilter;

// // import java.io.IOException;

// // @Component
// // public class JwtAuthenticationFilter extends OncePerRequestFilter {

// //     @Autowired
// //     private JwtService jwtService;

// //     @Autowired
// //     private SystemUserDetailsService userDetailsService;

// //     @Override
// //     protected void doFilterInternal(
// //             HttpServletRequest request,
// //             HttpServletResponse response,
// //             FilterChain filterChain)
// //             throws ServletException, IOException {

// //         String header = request.getHeader("Authorization");

// //         if (header != null && header.startsWith("Bearer ")) {

// //             String token = header.substring(7);

// //             if (jwtService.validateToken(token)) {

// //                 String username =
// //                         jwtService.extractUsername(token);

// //                 UserDetails userDetails =
// //                         userDetailsService.loadUserByUsername(username);

                       
// //                 UsernamePasswordAuthenticationToken auth =
// //                         new UsernamePasswordAuthenticationToken(
// //                                 userDetails,
// //                                 null,
// //                                 userDetails.getAuthorities());

// //                 SecurityContextHolder.getContext()
// //                         .setAuthentication(auth);
// //             }
// //         }

// //         filterChain.doFilter(request, response);
// //     }
// // }

// package com.example.demo.config;

// import com.example.demo.service.SystemUserDetailsService;
// import jakarta.servlet.FilterChain;
// import jakarta.servlet.ServletException;
// import jakarta.servlet.http.HttpServletRequest;
// import jakarta.servlet.http.HttpServletResponse;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
// import org.springframework.security.core.context.SecurityContextHolder;
// import org.springframework.security.core.userdetails.UserDetails;
// import org.springframework.stereotype.Component;
// import org.springframework.web.filter.OncePerRequestFilter;

// import java.io.IOException;

// @Component
// public class JwtAuthenticationFilter extends OncePerRequestFilter {

//     @Autowired
//     private JwtService jwtService;

//     @Autowired
//     private SystemUserDetailsService userDetailsService;

//     @Override
//     protected void doFilterInternal(
//             HttpServletRequest request,
//             HttpServletResponse response,
//             FilterChain filterChain)
//             throws ServletException, IOException {

//         String header = request.getHeader("Authorization");

//         if (header != null && header.startsWith("Bearer ")) {

//             String token = header.substring(7);

//             if (jwtService.validateToken(token)) {

//                 String username = jwtService.extractUsername(token);

//                 UserDetails userDetails =
//                         userDetailsService.loadUserByUsername(username);

//                 // Debug
//                 System.out.println("Username = " + username);
//                 System.out.println("Authorities = " + userDetails.getAuthorities());

//                 // Create Authentication object
//                 UsernamePasswordAuthenticationToken auth =
//                         new UsernamePasswordAuthenticationToken(
//                                 userDetails,
//                                 null,
//                                 userDetails.getAuthorities());

//                 // Set Authentication
//                 SecurityContextHolder.getContext().setAuthentication(auth);

//                 // Debug
//                 System.out.println("Authentication = "
//                         + SecurityContextHolder.getContext().getAuthentication());
//             }
//         }

//         filterChain.doFilter(request, response);
//     }
// }



package com.example.demo.config;

import com.example.demo.service.SystemUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SystemUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        System.out.println(
                "REQUEST: "
                        + request.getMethod()
                        + " "
                        + request.getRequestURI()
        );

        if (header == null) {
            System.out.println("Authorization header = NULL");
        } else {
            System.out.println("Authorization header present");
        }

        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {

                if (jwtService.validateToken(token)) {

                    String username =
                            jwtService.extractUsername(token);

                    System.out.println(
                            "JWT Username = " + username
                    );

                    UserDetails userDetails =
                            userDetailsService
                                    .loadUserByUsername(username);

                    System.out.println(
                            "User Authorities = "
                                    + userDetails.getAuthorities()
                    );

                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    SecurityContextHolder
                            .getContext()
                            .setAuthentication(auth);

                    System.out.println(
                            "Authentication = "
                                    + SecurityContextHolder
                                    .getContext()
                                    .getAuthentication()
                    );

                } else {

                    System.out.println(
                            "JWT validation FAILED"
                    );
                }

            } catch (Exception e) {

                System.out.println(
                        "JWT ERROR = " + e.getMessage()
                );
            }
        }

        filterChain.doFilter(request, response);
    }
}