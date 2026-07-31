package com.ng.myapp.service;

import com.ng.myapp.model.FeeInvoice;

import java.util.List;

public interface FeeService {
    List<FeeInvoice> getStudentInvoices(String userEmail);
    FeeInvoice payInvoice(Long invoiceId, String paymentMethod, String userEmail);
    List<FeeInvoice> getAllInvoices();
    FeeInvoice createInvoice(FeeInvoice invoice);
}
