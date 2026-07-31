package com.ng.myapp.service;

import com.ng.myapp.model.FeeInvoice;
import com.ng.myapp.model.User;
import com.ng.myapp.repo.FeeInvoiceRepo;
import com.ng.myapp.repo.UserRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class FeeServiceImpl implements FeeService {

    private final FeeInvoiceRepo feeInvoiceRepo;
    private final UserRepo userRepo;

    public FeeServiceImpl(FeeInvoiceRepo feeInvoiceRepo, UserRepo userRepo) {
        this.feeInvoiceRepo = feeInvoiceRepo;
        this.userRepo = userRepo;
    }

    @Override
    public List<FeeInvoice> getStudentInvoices(String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        List<FeeInvoice> invoices = feeInvoiceRepo.findByStudentEmail(user.getEmail());
        if (invoices == null || invoices.isEmpty()) {
            invoices = feeInvoiceRepo.findByStudentId(user.getId());
        }
        return invoices != null ? invoices : List.of();
    }

    @Override
    public FeeInvoice payInvoice(Long invoiceId, String paymentMethod, String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        FeeInvoice invoice = feeInvoiceRepo.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found with id: " + invoiceId));

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new IllegalArgumentException("Invoice is already paid");
        }

        invoice.setStatus("PAID");
        invoice.setPaidDate(LocalDate.now());
        invoice.setPaymentMethod(paymentMethod != null ? paymentMethod : "Credit Card");
        invoice.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        return feeInvoiceRepo.save(invoice);
    }

    @Override
    public List<FeeInvoice> getAllInvoices() {
        return feeInvoiceRepo.findAll();
    }

    @Override
    public FeeInvoice createInvoice(FeeInvoice invoice) {
        if (invoice.getStatus() == null) {
            invoice.setStatus("PENDING");
        }
        return feeInvoiceRepo.save(invoice);
    }
}
