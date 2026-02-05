package com.feap.controller;

import com.feap.dto.response.ApiResponse;
import com.feap.service.OrderService;
import com.feap.service.VNPayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@Slf4j
public class PaymentController {
    
    private final OrderService orderService;
    private final VNPayService vnPayService;
    
    @GetMapping("/vnpay/return")
    public ResponseEntity<Void> vnpayReturn(
            @RequestParam Map<String, String> params) {
        Long orderId = null;
        try {
            String vnpSecureHash = params.get("vnp_SecureHash");
            String vnpResponseCode = params.get("vnp_ResponseCode");
            String vnpTransactionId = params.get("vnp_TransactionNo");
            String vnpTxnRef = params.get("vnp_TxnRef");
            
            if (params.get("orderId") != null) {
                orderId = Long.parseLong(params.get("orderId"));
            } else if (vnpTxnRef != null) {
                orderId = orderService.getOrderByNumber(vnpTxnRef).getId();
            }
            
            log.info("Processing VNPay return for order: {}, responseCode: {}", orderId, vnpResponseCode);
            
            // Validate signature
            if (!vnPayService.validateSignature(params, vnpSecureHash)) {
                log.error("Invalid VNPay signature for order: {}", orderId);
                return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                        .location(java.net.URI.create("http://localhost:3001/payment-callback?status=failed&message=Invalid%20Signature&orderId=" + orderId))
                        .build();
            }
            
            // Handle payment result
            orderService.handleVNPayReturn(vnpTransactionId, vnpResponseCode, orderId);
            
            String status = "00".equals(vnpResponseCode) ? "success" : "failed";
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create("http://localhost:3001/payment-callback?status=" + status + "&orderId=" + orderId))
                    .build();
            
        } catch (Exception e) {
            log.error("Error processing VNPay return", e);
            String redirectUrl = "http://localhost:3001/payment-callback?status=failed&message=" + 
                    java.net.URLEncoder.encode(e.getMessage() != null ? e.getMessage() : "Unknown error", java.nio.charset.StandardCharsets.UTF_8);
            if (orderId != null) redirectUrl += "&orderId=" + orderId;
            
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create(redirectUrl))
                    .build();
        }
    }
    
    @PostMapping("/vnpay/notify")
    public ResponseEntity<String> vnpayNotify(@RequestParam Map<String, String> params) {
        try {
            String vnpSecureHash = params.get("vnp_SecureHash");
            String vnpResponseCode = params.get("vnp_ResponseCode");
            String vnpTransactionId = params.get("vnp_TransactionNo");
            String vnpTxnRef = params.get("vnp_TxnRef");
            Long orderId = null;
            
            if (params.get("orderId") != null) {
                orderId = Long.parseLong(params.get("orderId"));
            } else if (vnpTxnRef != null) {
                orderId = orderService.getOrderByNumber(vnpTxnRef).getId();
            }
            
            // Validate signature
            if (!vnPayService.validateSignature(params, vnpSecureHash)) {
                log.error("Invalid VNPay signature in notify for order: {}", orderId);
                return ResponseEntity.ok("FAIL");
            }
            
            // Handle payment result
            orderService.handleVNPayReturn(vnpTransactionId, vnpResponseCode, orderId);
            
            log.info("VNPay notify processed successfully for order: {}", orderId);
            return ResponseEntity.ok("SUCCESS");
            
        } catch (Exception e) {
            log.error("Error processing VNPay notify", e);
            return ResponseEntity.ok("FAIL");
        }
    }
    
    @PostMapping({"/vnpay-callback", "/vnpay/callback"})
    public ResponseEntity<ApiResponse<String>> verifyVNPayCallback(@RequestBody Map<String, String> params) {
        try {
            log.info("Received VNPay callback verification request with params: {}", params.keySet());
            
            String vnpSecureHash = params.get("vnp_SecureHash");
            String vnpResponseCode = params.get("vnp_ResponseCode");
            String vnpTransactionId = params.get("vnp_TransactionNo");
            String vnpTxnRef = params.get("vnp_TxnRef");
            String orderIdStr = params.get("orderId");
            
            if (vnpSecureHash == null) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Thiếu chữ ký xác thực (vnp_SecureHash)"));
            }

            // Validate signature
            boolean isSignatureValid = vnPayService.validateSignature(params, vnpSecureHash);
            if (!isSignatureValid) {
                log.error("Invalid VNPay signature. Received hash: {}", vnpSecureHash);
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Chữ ký thanh toán không hợp lệ. Vui lòng kiểm tra cấu hình."));
            }
            
            // Check response code
            if (!"00".equals(vnpResponseCode)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Thanh toán thất bại (Mã: " + vnpResponseCode + ")"));
            }

            Long orderId = null;
            if (orderIdStr != null) {
                orderId = Long.parseLong(orderIdStr);
            } else if (vnpTxnRef != null) {
                orderId = orderService.getOrderByNumber(vnpTxnRef).getId();
            }

            if (orderId == null) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Không tìm thấy mã đơn hàng"));
            }

            // Update order status
            orderService.handleVNPayReturn(vnpTransactionId, "00", orderId);
            
            return ResponseEntity.ok(ApiResponse.success("Thanh toán xác minh thành công", orderId.toString()));
        } catch (Exception e) {
            log.error("Error verifying VNPay callback", e);
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Xác minh thất bại: " + e.getMessage()));
        }
    }
}