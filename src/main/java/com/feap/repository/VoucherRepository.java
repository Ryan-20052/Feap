package com.feap.repository;

import com.feap.entity.Voucher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    
    Optional<Voucher> findByCode(String code);
    
    boolean existsByCode(String code);
    
    long countByIsActive(Boolean isActive);
    
    @Query("SELECT v FROM Voucher v WHERE " +
           "(:keyword IS NULL OR LOWER(v.code) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:isActive IS NULL OR v.isActive = :isActive)")
    Page<Voucher> findByFilters(@Param("keyword") String keyword, 
                               @Param("isActive") Boolean isActive, 
                               Pageable pageable);

    @Query("SELECT v FROM Voucher v WHERE v.code = :code AND v.isActive = true AND " +
           "(v.startDate IS NULL OR v.startDate <= :now) AND " +
           "(v.endDate IS NULL OR v.endDate >= :now) AND " +
           "(v.usageLimit IS NULL OR v.usedCount < v.usageLimit)")
    Optional<Voucher> findValidVoucher(@Param("code") String code, @Param("now") LocalDateTime now);
}
