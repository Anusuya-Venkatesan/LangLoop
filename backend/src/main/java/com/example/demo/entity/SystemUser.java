package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name="users")
public  class SystemUser{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    priva

}