package com.ng.myapp.repo;

import com.ng.myapp.model.FeeInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeeInvoiceRepo extends JpaRepository<FeeInvoice, Long> {
    List<FeeInvoice> findByStudentId(Long studentId);
    List<FeeInvoice> findByStudentEmail(String studentEmail);
}
