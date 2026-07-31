package com.ng.myapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "notices")
public class Notice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String content;
    private String category; // EXAM, EVENT, HOLIDAY, GENERAL, URGENT
    private String targetAudience; // ALL, STUDENTS, FACULTY
    private boolean pinned;
    private LocalDateTime postedDate;
    private String authorName;
}
