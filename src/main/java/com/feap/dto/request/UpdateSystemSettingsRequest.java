package com.feap.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSystemSettingsRequest {
    private String siteName;
    private String siteDescription;
    private String contactEmail;
    private String contactPhone;
    private String address;
    private String currency;
    private String timezone;
    private String language;
    private Boolean emailNotifications;
    private Boolean smsNotifications;
    private Boolean orderNotifications;
    private Integer lowStockThreshold;
    private Boolean maintenanceMode;
    private Boolean allowRegistration;
}
