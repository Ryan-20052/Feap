package com.feap.controller;

import com.feap.dto.request.VoucherRequest;
import com.feap.dto.response.ApiResponse;
import com.feap.entity.Voucher;
import com.feap.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/vouchers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class VoucherController {

    private final VoucherService voucherService;

    // Admin/Manager endpoints
    @GetMapping
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<Voucher>>> getVouchers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean isActive) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Voucher> vouchers = voucherService.getVouchers(keyword, isActive, pageable);
        return ResponseEntity.ok(ApiResponse.success(vouchers));
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Voucher>> createVoucher(@Valid @RequestBody VoucherRequest request) {
        try {
            Voucher voucher = voucherService.createVoucher(request);
            return ResponseEntity.ok(ApiResponse.success("Voucher created successfully", voucher));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to create voucher: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Voucher>> updateVoucher(
            @PathVariable Long id, 
            @Valid @RequestBody VoucherRequest request) {
        try {
            Voucher voucher = voucherService.updateVoucher(id, request);
            return ResponseEntity.ok(ApiResponse.success("Voucher updated successfully", voucher));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to update voucher: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteVoucher(@PathVariable Long id) {
        try {
            voucherService.deleteVoucher(id);
            return ResponseEntity.ok(ApiResponse.success("Voucher deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to delete voucher: " + e.getMessage()));
        }
    }

    // Public/User endpoints
    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<BigDecimal>> validateVoucher(@RequestBody Map<String, Object> payload) {
        try {
            String code = (String) payload.get("code");
            Number amount = (Number) payload.get("orderTotal");
            BigDecimal orderTotal = amount != null ? new BigDecimal(amount.toString()) : BigDecimal.ZERO;
            
            BigDecimal discount = voucherService.calculateDiscount(code, orderTotal);
            return ResponseEntity.ok(ApiResponse.success("Voucher applied", discount));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
