# 9. Architecture Decisions

This section documents key architectural decisions using a lightweight ADR (Architecture Decision Record) format.

## 9.1 ADR-001: ESP32 as Hardware Platform

**Status**: Accepted

**Context**: Need to select a microcontroller platform for the RailHub32 Controller that supports WiFi and multiple PWM outputs.

**Decision**: Use ESP32 microcontroller as the hardware platform.

**Rationale**:
- Built-in WiFi eliminates need for external modules
- 16 hardware PWM channels match output requirements exactly
- Dual-core processor provides adequate performance
- Large community and ecosystem
- Cost-effective for target market
- Sufficient memory (320 KB RAM, 4 MB Flash)

**Alternatives Considered**:
- **ESP8266**: Rejected - Limited GPIO and PWM channels
- **Raspberry Pi**: Rejected - Overkill, requires OS, higher power consumption
- **Arduino + WiFi Shield**: Rejected - More complex, higher cost

**Consequences**:
- ✅ Single-chip solution (simpler hardware)
- ✅ Good library support
- ⚠️ Limited to 2.4 GHz WiFi (no 5 GHz)
- ⚠️ Memory constraints require careful management

## 9.2 ADR-002: Arduino Framework

**Status**: Accepted

**Context**: Need to select a development framework for ESP32.

**Decision**: Use Arduino Framework for ESP32 development.

**Rationale**:
- Familiar API for embedded developers
- Extensive library ecosystem
- Good ESP32 support via Espressif
- Simplified development workflow
- PlatformIO integration

**Alternatives Considered**:
- **ESP-IDF (native)**: Rejected - More complex, steeper learning curve, longer development time

**Consequences**:
- ✅ Faster development
- ✅ Large library ecosystem
- ✅ Easier onboarding for developers
- ⚠️ Some limitations compared to native ESP-IDF
- ⚠️ Framework overhead (acceptable for this use case)

## 9.3 ADR-003: Monolithic Code Structure

**Status**: Accepted

**Context**: Need to decide on code organization structure.

**Decision**: Use single-file main application (`main.cpp`) instead of modular multi-file structure.

**Rationale**:
- Small codebase (~2400 lines) doesn't justify complex module structure
- Single file is easier to maintain for small project
- Embedded systems often use simpler structures
- No complex module dependencies to manage

**Alternatives Considered**:
- **Modular Structure**: Rejected - Adds complexity without clear benefit for current project size

**Consequences**:
- ✅ Simpler structure
- ✅ Easier to understand
- ✅ No module dependency management
- ⚠️ Less modular (acceptable for current size)
- ⚠️ May need refactoring if project grows significantly

## 9.4 ADR-004: AsyncWebServer for HTTP

**Status**: Accepted

**Context**: Need to select HTTP server library for ESP32.

**Decision**: Use ESPAsyncWebServer library for HTTP server.

**Rationale**:
- Asynchronous operation (non-blocking)
- Efficient memory usage
- Supports chunked responses (important for large HTML)
- Active maintenance and community support
- Better performance than synchronous alternatives

**Alternatives Considered**:
- **ESP8266WebServer**: Rejected - Synchronous, blocking operations
- **Custom HTTP server**: Rejected - Too complex, reinventing the wheel

**Consequences**:
- ✅ Non-blocking operation (responsive system)
- ✅ Efficient memory usage
- ✅ Supports large HTML content
- ⚠️ Dependency on external library
- ⚠️ LGPL license (acceptable for this use case)

## 9.5 ADR-005: WiFiManager for Configuration

**Status**: Accepted

**Context**: Need easy WiFi configuration mechanism for end users.

**Decision**: Use ESPAsyncWiFiManager for WiFi configuration via captive portal.

**Rationale**:
- Captive portal provides excellent user experience
- Automatic credential storage
- Async operation (non-blocking)
- Customizable portal interface
- No manual IP configuration required

**Alternatives Considered**:
- **Manual WiFi configuration**: Rejected - Poor user experience
- **WiFiManager (synchronous)**: Rejected - Blocking operations

**Consequences**:
- ✅ Excellent user experience (easy setup)
- ✅ No technical knowledge required
- ✅ Automatic credential management
- ⚠️ Dependency on external library
- ⚠️ Portal timeout management needed

## 9.6 ADR-006: Preferences for State Persistence

**Status**: Accepted

**Context**: Need to persist output states and configuration across reboots.

**Decision**: Use ESP32 Preferences API (NVRAM) for state persistence.

**Rationale**:
- Built-in to ESP32 framework (no external dependencies)
- Non-volatile storage (survives reboots)
- Simple key-value interface
- No external storage hardware required
- Sufficient for use case (small data)

**Alternatives Considered**:
- **EEPROM**: Rejected - Limited write cycles, more complex
- **External flash**: Rejected - Additional hardware, unnecessary complexity
- **SD card**: Rejected - Additional hardware, overkill

**Consequences**:
- ✅ Simple implementation
- ✅ No additional hardware
- ✅ Reliable persistence
- ⚠️ Limited storage capacity (sufficient for use case)
- ⚠️ Write cycle limits (not an issue for this use case)

## 9.7 ADR-007: WebSocket for Real-time Updates

**Status**: Accepted

**Context**: Need real-time status updates for web interface.

**Decision**: Use WebSocket protocol for real-time bidirectional communication.

**Rationale**:
- Low overhead compared to HTTP polling
- Full-duplex communication
- Standard protocol (browser support)
- Efficient for frequent updates
- Better user experience than polling

**Alternatives Considered**:
- **HTTP Polling**: Rejected - Higher overhead, less efficient, worse user experience
- **Server-Sent Events (SSE)**: Rejected - One-way only, less flexible

**Consequences**:
- ✅ Efficient real-time updates
- ✅ Low overhead
- ✅ Standard protocol
- ⚠️ Additional port (81) required
- ⚠️ Connection management needed

## 9.8 ADR-008: HTTP Only (No HTTPS)

**Status**: Accepted (with future consideration)

**Context**: Need to decide on encryption for web interface.

**Decision**: Use HTTP only (no HTTPS/TLS encryption) for current implementation.

**Rationale**:
- Simpler implementation (no certificate management)
- Lower CPU overhead
- Current use case is local network only
- No sensitive data transmitted
- Can be added later if needed

**Alternatives Considered**:
- **HTTPS/TLS**: Deferred - Adds complexity, certificate management, performance impact

**Consequences**:
- ✅ Simpler implementation
- ✅ Lower CPU usage
- ✅ Faster development
- ⚠️ No encryption (acceptable for local network)
- ⚠️ May need to add in future for broader deployment

**Future Consideration**: See Section 11 (Risks and Technical Debt) for HTTPS implementation plan.

## 9.9 ADR-009: Compile-Time Configuration

**Status**: Accepted

**Context**: Need to decide on configuration management approach.

**Decision**: Use compile-time configuration via header file (`config.h`).

**Rationale**:
- Simple, no runtime configuration parsing
- Type-safe (compile-time checks)
- Easy to customize per deployment
- No configuration file parsing overhead
- Sufficient for embedded system

**Alternatives Considered**:
- **Runtime Configuration File**: Rejected - Adds complexity, parsing overhead, file system dependency

**Consequences**:
- ✅ Simple implementation
- ✅ Type-safe
- ✅ No runtime overhead
- ⚠️ Requires recompilation for changes
- ⚠️ Acceptable for embedded system

## 9.10 ADR-010: Unity for Unit Testing

**Status**: Accepted

**Context**: Need unit testing framework for firmware validation.

**Decision**: Use Unity test framework for unit testing.

**Rationale**:
- Well-established for embedded systems
- PlatformIO integration
- Simple API
- Good documentation
- Supports both native and hardware testing

**Alternatives Considered**:
- **Google Test**: Rejected - More complex, less suitable for embedded
- **Custom testing**: Rejected - Reinventing the wheel

**Consequences**:
- ✅ Good PlatformIO integration
- ✅ Supports native and hardware testing
- ✅ Simple API
- ✅ 33 tests covering key functionality
- ⚠️ Additional dependency (acceptable)

## 9.11 Decision Summary

| ADR | Decision | Status | Impact |
|-----|----------|--------|--------|
| ADR-001 | ESP32 Platform | Accepted | High - Hardware foundation |
| ADR-002 | Arduino Framework | Accepted | High - Development approach |
| ADR-003 | Monolithic Structure | Accepted | Medium - Code organization |
| ADR-004 | AsyncWebServer | Accepted | High - Web server |
| ADR-005 | WiFiManager | Accepted | High - User experience |
| ADR-006 | Preferences Storage | Accepted | Medium - State persistence |
| ADR-007 | WebSocket | Accepted | Medium - Real-time updates |
| ADR-008 | HTTP Only | Accepted | Low - Security (local network) |
| ADR-009 | Compile-Time Config | Accepted | Low - Configuration approach |
| ADR-010 | Unity Testing | Accepted | Medium - Testing framework |

---

## Change Log

- **2025-11-19**: Initial documentation created

