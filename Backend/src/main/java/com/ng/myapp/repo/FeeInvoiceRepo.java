package com.ng.myapp.repo;

import com.ng.myapp.model.FeeInvoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeeInvoiceRepo extends JpaRepository<FeeInvoice, Long> {
    List<FeeInvoice> findByStudentId(Long studentId);

    List<FeeInvoice> findByStudentEmail(String studentEmail);
}
