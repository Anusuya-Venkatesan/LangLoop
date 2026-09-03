// package com.example.demo.service;

// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.SystemUserRepository;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.security.core.authority.SimpleGrantedAuthority;
// import org.springframework.security.core.userdetails.*;
// import org.springframework.stereotype.Service;

// import java.util.List;

// @Service
// public class SystemUserDetailsService implements UserDetailsService {

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @Override
//     public UserDetails loadUserByUsername(String email)
//             throws UsernameNotFoundException {

//         SystemUser user = systemUserRepository.findByEmail(email)
//                 .orElseThrow(() ->
//                         new UsernameNotFoundException("User not found"));

//                 //line
//                 System.out.println("Database Role = " + user.getRole());
// System.out.println("Spring Authority = ROLE_" + user.getRole());

//         return new User(
//                 user.getEmail(),
//                 user.getPassword(),
//                 List.of(new SimpleGrantedAuthority(
//                         "ROLE_" + user.getRole()))
//         );
//     }
// }

package com.example.demo.service;

import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SystemUserDetailsService implements UserDetailsService {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        SystemUser user = systemUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "User not found: " + username
                        ));

        System.out.println("Database Username = " + user.getUsername());
        System.out.println("Database Role = " + user.getRole());
        System.out.println("Spring Authority = ROLE_" + user.getRole());

        return new User(
                user.getUsername(),
                user.getPassword(),
                List.of(
                        new SimpleGrantedAuthority(
                                "ROLE_" + user.getRole()
                        )
                )
        );
    }
}