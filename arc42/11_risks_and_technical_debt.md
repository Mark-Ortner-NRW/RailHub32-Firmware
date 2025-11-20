# 11. Risks and Technical Debt

## 11.1 Technical Risks

### 11.1.1 Risk: HTTP Only (No Encryption)

**Risk Level**: Medium

**Description**: Current implementation uses HTTP only, no HTTPS/TLS encryption. All communication is unencrypted.

**Impact**: 
- No protection against network sniffing
- Credentials transmitted in plain text (WiFi password during setup)
- Vulnerable to man-in-the-middle attacks

**Probability**: Low (local network use case)

**Mitigation**:
- Current: Acceptable for local network deployment
- Future: Implement HTTPS/TLS support (see Technical Debt)

**Status**: Accepted risk for current use case

### 11.1.2 Risk: Memory Fragmentation

**Risk Level**: Low

**Description**: Extended operation with frequent string operations and JSON serialization may cause heap fragmentation.

**Impact**:
- Potential out-of-memory errors
- System instability
- Reduced available heap over time

**Probability**: Low (current implementation uses efficient string handling)

**Mitigation**:
- Use chunked HTTP responses (avoids large buffers)
- Efficient JSON serialization (ArduinoJson)
- Monitor heap usage via status endpoint
- String operations optimized for embedded context

**Status**: Low risk, monitored

### 11.1.3 Risk: WiFi Connection Stability

**Risk Level**: Low

**Description**: WiFi connection may be unstable in some environments (interference, weak signal).

**Impact**:
- Temporary loss of web interface access
- Need for manual reconnection

**Probability**: Low (WiFiManager handles reconnection)

**Mitigation**:
- Automatic reconnection via WiFiManager
- Fallback to AP mode if connection fails
- Status LED indicates connection state

**Status**: Low risk, handled automatically

### 11.1.4 Risk: Limited GPIO Pins

**Risk Level**: Low

**Description**: ESP32 has limited GPIO pins, and some are reserved (flash pins 6-11).

**Impact**:
- Maximum 16 outputs (hardware limit)
- May not be sufficient for large layouts

**Probability**: Low (16 outputs sufficient for most use cases)

**Mitigation**:
- Current pin assignment uses available GPIOs
- Documentation clearly states 16-output limit
- Future: Consider I2C/SPI expanders if needed

**Status**: Accepted limitation

### 11.1.5 Risk: Single Point of Failure

**Risk Level**: Low

**Description**: Single ESP32 device, no redundancy.

**Impact**:
- Device failure = complete system failure
- No backup or failover

**Probability**: Low (ESP32 is reliable hardware)

**Mitigation**:
- State persistence (survives reboots)
- Error recovery mechanisms
- Clear documentation of limitations

**Status**: Accepted for single-device use case

## 11.2 Technical Debt

### 11.2.1 HTTPS/TLS Support

**Priority**: Medium

**Description**: Current implementation uses HTTP only. HTTPS/TLS encryption should be added for broader deployment scenarios.

**Impact**:
- Security improvement
- Enables internet-facing deployment
- Better protection of credentials

**Effort**: High (certificate management, performance impact)

**Plan**:
1. Generate self-signed certificate (or use Let's Encrypt)
2. Implement HTTPS server (ESPAsyncWebServer supports it)
3. Update web interface to use HTTPS
4. Handle certificate validation in browsers
5. Performance testing (TLS overhead)

**Status**: Deferred (not needed for current local network use case)

**Related**: See `include/certificates.h` (placeholder, unused)

### 11.2.2 Modular Code Structure

**Priority**: Low

**Description**: Current monolithic structure (`main.cpp` ~2400 lines) may benefit from modularization if project grows.

**Impact**:
- Better code organization
- Easier maintenance
- Reusability

**Effort**: Medium (refactoring, testing)

**Plan**:
1. Identify logical modules (output control, web server, WiFi, storage)
2. Split into separate files
3. Define clear interfaces
4. Update tests
5. Maintain backward compatibility

**Status**: Not needed for current project size

### 11.2.3 User Authentication

**Priority**: Low

**Description**: No user authentication - anyone on network can access device.

**Impact**:
- Security risk in shared networks
- No access control

**Effort**: Medium (authentication system, session management)

**Plan**:
1. Implement basic authentication (username/password)
2. Session management
3. Password storage (hashed in NVRAM)
4. Login page
5. Protected API endpoints

**Status**: Deferred (not needed for current use case)

### 11.2.4 OTA (Over-The-Air) Updates

**Priority**: Low

**Description**: No OTA update capability - firmware updates require physical access.

**Impact**:
- Inconvenient for remote devices
- Requires physical access for updates

**Effort**: High (OTA implementation, partition management)

**Plan**:
1. Implement OTA update server
2. Partition management (already have OTA partition)
3. Update verification
4. Rollback mechanism
5. Web interface for updates

**Status**: Deferred (not needed for current use case)

### 11.2.5 Configuration File Support

**Priority**: Low

**Description**: Configuration is compile-time only (`config.h`). Runtime configuration file would allow changes without recompilation.

**Impact**:
- More flexible configuration
- Easier customization

**Effort**: Medium (file system, parsing, validation)

**Plan**:
1. Implement SPIFFS or LittleFS
2. Configuration file format (JSON)
3. Runtime parsing and validation
4. Web interface for configuration
5. Migration from compile-time config

**Status**: Deferred (compile-time config sufficient for current use case)

### 11.2.6 Enhanced Error Logging

**Priority**: Low

**Description**: Current error logging is Serial-only. Enhanced logging (file, remote) would improve debugging.

**Impact**:
- Better debugging capabilities
- Remote diagnostics

**Effort**: Medium (logging system, storage/transmission)

**Plan**:
1. Structured logging system
2. Log levels and filtering
3. Log storage (SPIFFS) or remote transmission
4. Log rotation
5. Web interface for log viewing

**Status**: Deferred (Serial logging sufficient for current use case)

## 11.3 Known Issues

### 11.3.1 CPU Load Estimation

**Issue**: CPU load calculation is estimated, not precise.

**Description**: Current implementation uses simple heuristics for CPU load (stack watermark, heap usage).

**Impact**: CPU load values are approximate, not accurate.

**Workaround**: Values are indicative, not precise measurements.

**Status**: Accepted limitation

### 11.3.2 WebSocket Reconnection

**Issue**: WebSocket clients must manually reconnect if connection is lost.

**Description**: No automatic reconnection in browser client code.

**Impact**: Users may need to refresh page if connection drops.

**Workaround**: Browser refresh reconnects WebSocket.

**Status**: Minor issue, acceptable for current use case

### 11.3.3 mDNS Resolution

**Issue**: mDNS (`.local` domain) may not work on all networks/devices.

**Description**: Some routers or devices don't support mDNS resolution.

**Impact**: Users may need to use IP address instead of device name.

**Workaround**: Use IP address directly, or configure router DNS.

**Status**: Known limitation, documented

## 11.4 Risk Summary

| Risk | Level | Mitigation | Status |
|------|-------|------------|--------|
| HTTP Only | Medium | Acceptable for local network | Accepted |
| Memory Fragmentation | Low | Efficient string handling | Monitored |
| WiFi Stability | Low | Automatic reconnection | Handled |
| Limited GPIO | Low | Documented limitation | Accepted |
| Single Point of Failure | Low | State persistence | Accepted |

## 11.5 Technical Debt Summary

| Debt Item | Priority | Effort | Status |
|-----------|----------|--------|--------|
| HTTPS/TLS | Medium | High | Deferred |
| Modular Structure | Low | Medium | Not Needed |
| User Authentication | Low | Medium | Deferred |
| OTA Updates | Low | High | Deferred |
| Config File | Low | Medium | Deferred |
| Enhanced Logging | Low | Medium | Deferred |

## 11.6 Recommendations

### 11.6.1 Short Term (Next Release)

- ✅ Monitor memory usage in production
- ✅ Document known limitations clearly
- ✅ Continue unit test coverage

### 11.6.2 Medium Term (Future Releases)

- Consider HTTPS/TLS if deployment expands beyond local network
- Evaluate modular structure if codebase grows significantly
- Add user authentication if shared network deployment needed

### 11.6.3 Long Term (Future Versions)

- Implement OTA updates for remote devices
- Add configuration file support for runtime configuration
- Enhanced logging for production debugging

---

## Change Log

- **2025-11-19**: Initial documentation created

