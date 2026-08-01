package com.ng.myapp.controller;

import com.ng.myapp.model.FeeInvoice;
import com.ng.myapp.model.User;
import com.ng.myapp.repo.FeeInvoiceRepo;
import com.ng.myapp.repo.UserRepo;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/fees")
public class FeeController {

    private final FeeInvoiceRepo feeInvoiceRepo;
    private final UserRepo userRepo;

    public FeeController(FeeInvoiceRepo feeInvoiceRepo, UserRepo userRepo) {
        this.feeInvoiceRepo = feeInvoiceRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/my-invoices")
    public ResponseEntity<List<FeeInvoice>> getMyInvoices(Principal principal) {
        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Optional<User> userOpt = userRepo.findByEmail(principal.getName());
        if (userOpt.isEmpty())
            return ResponseEntity.badRequest().build();
        User user = userOpt.get();

        List<FeeInvoice> invoices = feeInvoiceRepo.findByStudentEmail(user.getEmail());
        if (invoices == null || invoices.isEmpty()) {
            invoices = feeInvoiceRepo.findByStudentId(user.getId());
        }

        return ResponseEntity.ok(invoices != null ? invoices : List.of());
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payInvoice(@PathVariable Long id,
            @RequestParam(defaultValue = "Credit Card") String paymentMethod, Principal principal) {
        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized session");
        }
        Optional<User> userOpt = userRepo.findByEmail(principal.getName());
        if (userOpt.isEmpty())
            return ResponseEntity.badRequest().body("User not found");

        Optional<FeeInvoice> invoiceOpt = feeInvoiceRepo.findById(id);
        if (invoiceOpt.isEmpty())
            return ResponseEntity.notFound().build();

        FeeInvoice invoice = invoiceOpt.get();
        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            return ResponseEntity.badRequest().body("Invoice is already paid");
        }

        invoice.setStatus("PAID");
        invoice.setPaidDate(LocalDate.now());
        invoice.setPaymentMethod(paymentMethod);
        invoice.setTransactionRef("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        FeeInvoice saved = feeInvoiceRepo.save(invoice);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<FeeInvoice>> getAllInvoices() {
        return ResponseEntity.ok(feeInvoiceRepo.findAll());
    }

    @PostMapping("/admin/create")
    public ResponseEntity<FeeInvoice> createInvoice(@RequestBody FeeInvoice invoice) {
        if (invoice.getStatus() == null) {
            invoice.setStatus("PENDING");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(feeInvoiceRepo.save(invoice));
    }

    @PutMapping("/admin/{id}")
    public ResponseEntity<FeeInvoice> updateInvoice(@PathVariable Long id, @RequestBody FeeInvoice invoiceDetails) {
        Optional<FeeInvoice> opt = feeInvoiceRepo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        FeeInvoice existing = opt.get();
        if (invoiceDetails.getTitle() != null) existing.setTitle(invoiceDetails.getTitle());
        if (invoiceDetails.getCategory() != null) existing.setCategory(invoiceDetails.getCategory());
        if (invoiceDetails.getAmount() != null) existing.setAmount(invoiceDetails.getAmount());
        if (invoiceDetails.getDueDate() != null) existing.setDueDate(invoiceDetails.getDueDate());
        if (invoiceDetails.getStatus() != null) existing.setStatus(invoiceDetails.getStatus());
        if (invoiceDetails.getStudentId() != null) existing.setStudentId(invoiceDetails.getStudentId());
        if (invoiceDetails.getStudentName() != null) existing.setStudentName(invoiceDetails.getStudentName());
        if (invoiceDetails.getStudentEmail() != null) existing.setStudentEmail(invoiceDetails.getStudentEmail());
        return ResponseEntity.ok(feeInvoiceRepo.save(existing));
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<Void> deleteInvoice(@PathVariable Long id) {
        if (!feeInvoiceRepo.existsById(id)) return ResponseEntity.notFound().build();
        feeInvoiceRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
