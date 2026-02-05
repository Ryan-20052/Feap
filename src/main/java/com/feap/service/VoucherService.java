package com.feap.service;

import com.feap.dto.request.VoucherRequest;
import com.feap.entity.Voucher;
import com.feap.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class VoucherService {

    private final VoucherRepository voucherRepository;

    @Transactional(readOnly = true)
    public Page<Voucher> getVouchers(String keyword, Boolean isActive, Pageable pageable) {
        return voucherRepository.findByFilters(keyword, isActive, pageable);
    }

    @Transactional(readOnly = true)
    public Voucher getVoucherById(Long id) {
        return voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
    }

    @Transactional
    public Voucher createVoucher(VoucherRequest request) {
        if (voucherRepository.existsByCode(request.getCode().toUpperCase())) {
            throw new RuntimeException("Voucher code already exists");
        }

        Voucher voucher = Voucher.builder()
                .code(request.getCode().toUpperCase())
                .discountType(request.getDiscountType())
                .discountValue(request.getDiscountValue())
                .minOrderAmount(request.getMinOrderAmount())
                .maxDiscountAmount(request.getMaxDiscountAmount())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .usageLimit(request.getUsageLimit())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .usedCount(0)
                .build();

        return voucherRepository.save(voucher);
    }

    @Transactional
    public Voucher updateVoucher(Long id, VoucherRequest request) {
        Voucher voucher = getVoucherById(id);

        // Only check duplicate if code is changing
        if (!voucher.getCode().equals(request.getCode().toUpperCase()) && 
            voucherRepository.existsByCode(request.getCode().toUpperCase())) {
            throw new RuntimeException("Voucher code already exists");
        }

        voucher.setCode(request.getCode().toUpperCase());
        voucher.setDiscountType(request.getDiscountType());
        voucher.setDiscountValue(request.getDiscountValue());
        voucher.setMinOrderAmount(request.getMinOrderAmount());
        voucher.setMaxDiscountAmount(request.getMaxDiscountAmount());
        voucher.setStartDate(request.getStartDate());
        voucher.setEndDate(request.getEndDate());
        voucher.setUsageLimit(request.getUsageLimit());
        
        if (request.getIsActive() != null) {
            voucher.setIsActive(request.getIsActive());
        }

        return voucherRepository.save(voucher);
    }

    @Transactional
    public void deleteVoucher(Long id) {
        if (!voucherRepository.existsById(id)) {
            throw new RuntimeException("Voucher not found");
        }
        voucherRepository.deleteById(id);
    }
    
    @Transactional(readOnly = true)
    public BigDecimal calculateDiscount(String code, BigDecimal orderTotal) {
        if (code == null || code.trim().isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        Voucher voucher = voucherRepository.findValidVoucher(code.toUpperCase(), LocalDateTime.now())
                .orElseThrow(() -> new RuntimeException("Voucher invalid or expired"));
                
        if (voucher.getMinOrderAmount() != null && orderTotal.compareTo(voucher.getMinOrderAmount()) < 0) {
            throw new RuntimeException("Order total does not meet minimum requirement: " + voucher.getMinOrderAmount());
        }
        
        BigDecimal discount = BigDecimal.ZERO;
        if (voucher.getDiscountType() == Voucher.DiscountType.FIXED_AMOUNT) {
            discount = voucher.getDiscountValue();
        } else {
            discount = orderTotal.multiply(voucher.getDiscountValue().divide(BigDecimal.valueOf(100), 4, java.math.RoundingMode.HALF_UP));
            if (voucher.getMaxDiscountAmount() != null && discount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                discount = voucher.getMaxDiscountAmount();
            }
        }
        
        // Discount cannot exceed order total
        if (discount.compareTo(orderTotal) > 0) {
            discount = orderTotal;
        }
        
        return discount;
    }
    
    @Transactional
    public void applyVoucher(String code) {
        if (code == null || code.trim().isEmpty()) return;
        
        Voucher voucher = voucherRepository.findByCode(code.toUpperCase())
                .orElse(null);
                
        if (voucher != null) {
            voucher.setUsedCount(voucher.getUsedCount() + 1);
            voucherRepository.save(voucher);
        }
    }
    
    @Transactional(readOnly = true)
    public long getTotalVouchersCount() {
        return voucherRepository.count();
    }
    
    @Transactional(readOnly = true)
    public long getActiveVouchersCount() {
        return voucherRepository.countByIsActive(true);
    }
}
