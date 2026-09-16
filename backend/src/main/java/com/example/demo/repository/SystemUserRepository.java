// package com.example.demo.repository;

// import com.example.demo.entity.SystemUser;
// import org.springframework.data.jpa.repository.JpaRepository;

// import java.util.Optional;

// public interface SystemUserRepository extends JpaRepository<SystemUser, Long> {

//     Optional<SystemUser> findByUsername(String username);

//     Optional<SystemUser> findByEmail(String email);

//     Optional<SystemUser> findByUsernameIgnoreCase(String username);

//     Optional<SystemUser> findByEmailIgnoreCase(String email);

//     boolean existsByUsername(String username);

//     boolean existsByEmail(String email);
// }






package com.example.demo.repository;

import com.example.demo.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SystemUserRepository extends JpaRepository<SystemUser, Long> {

    Optional<SystemUser> findByUsername(String username);

    Optional<SystemUser> findByEmail(String email);

    Optional<SystemUser> findByUsernameIgnoreCase(String username);

    Optional<SystemUser> findByEmailIgnoreCase(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    // Returns every registered user with the requested role.
    // This is used by the admin linguist-assignment dropdown so
    // linguists do not have to be assigned to a track first.
    List<SystemUser> findByRoleIgnoreCase(String role);
}
