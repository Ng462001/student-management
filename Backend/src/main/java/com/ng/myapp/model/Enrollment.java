package com.ng.myapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Data
@Table(name = "enrollments")
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long studentId;
    private String studentEmail;
    private String studentName;
    private Long courseId;
    private String courseCode;
    private String courseTitle;
    private LocalDate enrollmentDate;
    private String status; // ENROLLED, COMPLETED, DROPPED
    private String grade; // A+, A, B, C, N/A
}
