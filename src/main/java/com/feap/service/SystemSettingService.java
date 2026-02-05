package com.feap.service;

import com.feap.dto.request.UpdateSystemSettingsRequest;
import com.feap.dto.response.SystemSettingsResponse;
import com.feap.entity.SystemSetting;
import com.feap.repository.SystemSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SystemSettingService {

    private final SystemSettingRepository systemSettingRepository;

    @Transactional(readOnly = true)
    public SystemSettingsResponse getSettings() {
        List<SystemSetting> settings = systemSettingRepository.findAll();
        Map<String, String> settingsMap = settings.stream()
                .collect(Collectors.toMap(SystemSetting::getSettingKey, SystemSetting::getSettingValue));

        return SystemSettingsResponse.builder()
                .siteName(settingsMap.getOrDefault("siteName", "FEAP - Fast and Cheap"))
                .siteDescription(settingsMap.getOrDefault("siteDescription", "Nền tảng thương mại điện tử hàng đầu Việt Nam"))
                .contactEmail(settingsMap.getOrDefault("contactEmail", "contact@feap.vn"))
                .contactPhone(settingsMap.getOrDefault("contactPhone", "1900-1234"))
                .address(settingsMap.getOrDefault("address", "123 Đường ABC, Quận 1, TP.HCM"))
                .currency(settingsMap.getOrDefault("currency", "VND"))
                .timezone(settingsMap.getOrDefault("timezone", "Asia/Ho_Chi_Minh"))
                .language(settingsMap.getOrDefault("language", "vi"))
                .emailNotifications(Boolean.parseBoolean(settingsMap.getOrDefault("emailNotifications", "true")))
                .smsNotifications(Boolean.parseBoolean(settingsMap.getOrDefault("smsNotifications", "false")))
                .orderNotifications(Boolean.parseBoolean(settingsMap.getOrDefault("orderNotifications", "true")))
                .lowStockThreshold(Integer.parseInt(settingsMap.getOrDefault("lowStockThreshold", "10")))
                .maintenanceMode(Boolean.parseBoolean(settingsMap.getOrDefault("maintenanceMode", "false")))
                .allowRegistration(Boolean.parseBoolean(settingsMap.getOrDefault("allowRegistration", "true")))
                .build();
    }

    @Transactional
    public SystemSettingsResponse updateSettings(UpdateSystemSettingsRequest request) {
        Map<String, String> currentSettings = new HashMap<>();
        
        // Helper to put only if not null
        if (request.getSiteName() != null) currentSettings.put("siteName", request.getSiteName());
        if (request.getSiteDescription() != null) currentSettings.put("siteDescription", request.getSiteDescription());
        if (request.getContactEmail() != null) currentSettings.put("contactEmail", request.getContactEmail());
        if (request.getContactPhone() != null) currentSettings.put("contactPhone", request.getContactPhone());
        if (request.getAddress() != null) currentSettings.put("address", request.getAddress());
        if (request.getCurrency() != null) currentSettings.put("currency", request.getCurrency());
        if (request.getTimezone() != null) currentSettings.put("timezone", request.getTimezone());
        if (request.getLanguage() != null) currentSettings.put("language", request.getLanguage());
        if (request.getEmailNotifications() != null) currentSettings.put("emailNotifications", String.valueOf(request.getEmailNotifications()));
        if (request.getSmsNotifications() != null) currentSettings.put("smsNotifications", String.valueOf(request.getSmsNotifications()));
        if (request.getOrderNotifications() != null) currentSettings.put("orderNotifications", String.valueOf(request.getOrderNotifications()));
        if (request.getLowStockThreshold() != null) currentSettings.put("lowStockThreshold", String.valueOf(request.getLowStockThreshold()));
        if (request.getMaintenanceMode() != null) currentSettings.put("maintenanceMode", String.valueOf(request.getMaintenanceMode()));
        if (request.getAllowRegistration() != null) currentSettings.put("allowRegistration", String.valueOf(request.getAllowRegistration()));

        for (Map.Entry<String, String> entry : currentSettings.entrySet()) {
            SystemSetting setting = systemSettingRepository.findBySettingKey(entry.getKey())
                    .orElse(SystemSetting.builder().settingKey(entry.getKey()).build());
            setting.setSettingValue(entry.getValue());
            systemSettingRepository.save(setting);
        }

        return getSettings();
    }
}
