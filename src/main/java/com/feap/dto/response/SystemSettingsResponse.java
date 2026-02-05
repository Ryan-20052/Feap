package com.feap.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemSettingsResponse {
    private String siteName;
    private String siteDescription;
    private String contactEmail;
    private String contactPhone;
    private String address;
    private String currency;
    private String timezone;
    private String language;
    private boolean emailNotifications;
    private boolean smsNotifications;
    private boolean orderNotifications;
    private int lowStockThreshold;
    private boolean maintenanceMode;
    private boolean allowRegistration;
}
