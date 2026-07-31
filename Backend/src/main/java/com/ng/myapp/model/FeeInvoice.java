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
@Table(name = "fee_invoices")
public class FeeInvoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long studentId;
    private String studentEmail;
    private String studentName;
    private String title;
    private String category; // Tuition, Lab, Library, Hostel, Exam
    private Double amount;
    private LocalDate dueDate;
    private LocalDate paidDate;
    private String status; // PAID, PENDING, OVERDUE
    private String paymentMethod;
    private String transactionRef;
}
