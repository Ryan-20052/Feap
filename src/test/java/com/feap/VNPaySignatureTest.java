package com.feap;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class VNPaySignatureTest {
    public static void main(String[] args) throws Exception {
        String secret = "2IJC6NG82IYYVY5AZZUSZD95LQPRNT8W";
        Map<String, String> params = new HashMap<>();
        params.put("vnp_Amount", "1000000");
        params.put("vnp_Command", "pay");
        params.put("vnp_CreateDate", "20210801153333");
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_IpAddr", "127.0.0.1");
        params.put("vnp_Locale", "vn");
        params.put("vnp_OrderInfo", "Thanh toan don hang 123");
        params.put("vnp_OrderType", "other");
        params.put("vnp_ReturnUrl", "http://localhost:3001/payment-callback");
        params.put("vnp_TmnCode", "KZQMRQ8N");
        params.put("vnp_TxnRef", "123");
        params.put("vnp_Version", "2.1.0");

        String hash = calculateHash(params, secret);
        System.out.println("Calculated Hash: " + hash);
        
        // Simulate callback
        params.put("vnp_ResponseCode", "00");
        params.put("vnp_TransactionNo", "12345678");
        // Remove SecureHash if it was there
        params.remove("vnp_SecureHash");
        
        String callbackHash = calculateHash(params, secret);
        System.out.println("Callback Hash: " + callbackHash);
    }

    private static String calculateHash(Map<String, String> params, String secret) throws Exception {
        List<String> fieldNames = new ArrayList<>(params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = params.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8.toString()).replace("+", "%20"));
                if (itr.hasNext()) {
                    hashData.append('&');
                }
            }
        }
        return hmacSHA512(secret, hashData.toString());
    }

    private static String hmacSHA512(String key, String data) throws Exception {
        Mac hmac512 = Mac.getInstance("HmacSHA512");
        byte[] hmacKeyBytes = key.getBytes();
        final SecretKeySpec secretKey = new SecretKeySpec(hmacKeyBytes, "HmacSHA512");
        hmac512.init(secretKey);
        byte[] dataBytes = data.getBytes(StandardCharsets.UTF_8);
        byte[] result = hmac512.doFinal(dataBytes);
        StringBuilder sb = new StringBuilder(2 * result.length);
        for (byte b : result) {
            sb.append(String.format("%02x", b & 0xff));
        }
        return sb.toString();
    }
}
