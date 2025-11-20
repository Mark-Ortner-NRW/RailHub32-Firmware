# 8. Crosscutting Concepts

## 8.1 Design Principles

### 8.1.1 Simplicity First

**Principle**: Prefer simple solutions over complex ones.

**Examples**:
- Single-file main application (no over-modularization)
- Header-based configuration (no runtime config parsing)
- Direct GPIO control (no abstraction layers)
- Monolithic structure (acceptable for ~2400 lines)

**Rationale**: Embedded systems benefit from simplicity. Over-engineering adds complexity without clear benefits for this project size.

### 8.1.2 Resource Efficiency

**Principle**: Minimize memory and CPU usage.

**Examples**:
- Chunked HTTP responses for large HTML (avoids large buffers)
- Efficient JSON serialization (ArduinoJson)
- 2-second WebSocket interval (not continuous polling)
- String operations optimized for embedded context
- PWM frequency: 5 kHz (balance between smoothness and CPU load)

**Rationale**: ESP32 has limited resources (320 KB RAM). Every byte counts.

### 8.1.3 User Experience Priority

**Principle**: Make setup and operation as easy as possible.

**Examples**:
- WiFiManager captive portal (no manual IP configuration)
- Responsive web interface (mobile-friendly)
- Multi-language support (6 languages)
- Visual feedback (status LED, web UI)
- State persistence (survives reboots)

**Rationale**: Target users are hobbyists, not necessarily technical experts.

### 8.1.4 Reliability and Recovery

**Principle**: Handle errors gracefully and recover automatically.

**Examples**:
- Automatic WiFi reconnection
- State persistence (survives crashes/reboots)
- Input validation (brightness range, pin validation)
- Error logging via Serial
- Graceful degradation (AP mode if WiFi fails)

**Rationale**: Embedded devices should be robust and self-healing.

## 8.2 Architectural Patterns

### 8.2.1 Event-Driven Architecture

**Pattern**: Non-blocking, event-driven operations.

**Implementation**:
- `AsyncWebServer`: Non-blocking HTTP handling
- `WiFiManager.loop()`: Event processing
- `WebSocket.loop()`: Event processing
- Timer-based periodic tasks

**Benefits**:
- Responsive system (no blocking)
- Efficient resource usage
- Scalable to multiple clients

### 8.2.2 State Machine Pattern

**Pattern**: Implicit state machine for WiFi connection.

**States**:
1. **Initialization**: Boot sequence
2. **WiFi Connection**: Attempt connection
3. **AP Mode**: Configuration portal
4. **Connected**: Normal operation
5. **Error Recovery**: Reconnection attempts

**Implementation**: WiFiManager handles transitions.

```mermaid
stateDiagram-v2
    [*] --> Initialization
    Initialization --> WiFiConnection
    WiFiConnection --> Connected: Success
    WiFiConnection --> APMode: Failed/No Credentials
    APMode --> PortalActive: User connects
    PortalActive --> SaveCredentials: User configures
    SaveCredentials --> Restart: Save complete
    Restart --> Initialization
    Connected --> NormalOperation
    NormalOperation --> ErrorRecovery: Connection lost
    ErrorRecovery --> Connected: Reconnect success
    ErrorRecovery --> APMode: Reconnect failed
    NormalOperation --> [*]
```

### 8.2.3 Singleton Pattern

**Pattern**: Single instances of global resources.

**Examples**:
- `AsyncWebServer* server`: Single web server instance
- `WebSocketsServer* ws`: Single WebSocket server
- `Preferences preferences`: Single storage instance
- `AsyncWiFiManager wifiManager`: Single WiFi manager

**Rationale**: Embedded systems typically have single instances of these resources.

## 8.3 Error Handling Strategy

### 8.3.1 Error Categories

**Input Validation Errors**:
- Invalid JSON: Return 400 Bad Request
- Invalid pin: Return 404 Not Found
- Invalid brightness: Clamp to valid range (0-100%)

**System Errors**:
- WiFi disconnection: Automatic reconnection attempt
- Storage errors: Log to Serial, continue operation
- Memory errors: Log to Serial, graceful degradation

**Hardware Errors**:
- GPIO errors: Log to Serial, skip invalid pins
- PWM errors: Log to Serial, continue with other outputs

### 8.3.2 Error Recovery

**Automatic Recovery**:
- WiFi reconnection: Automatic retry
- State persistence: Retry on failure (with logging)

**Manual Recovery**:
- Configuration reset: Button press (3 seconds)
- Factory reset: `/api/reset` endpoint

**Error Logging**:
- All errors logged to Serial (115200 baud)
- Format: `[ERROR] <message>`
- Includes context (function, values)

```mermaid
flowchart TD
    Error[Error Occurs] --> ErrorType{Error Type?}
    
    ErrorType -->|Input Validation| Validate[Validate Input]
    Validate -->|Invalid JSON| Return400[Return 400 Bad Request]
    Validate -->|Invalid Pin| Return404[Return 404 Not Found]
    Validate -->|Invalid Brightness| Clamp[Clamp to Valid Range]
    
    ErrorType -->|System Error| SystemError[System Error Handler]
    SystemError -->|WiFi Disconnect| WiFiReconnect[Attempt Reconnection]
    SystemError -->|Storage Error| LogStorage[Log to Serial, Continue]
    SystemError -->|Memory Error| LogMemory[Log to Serial, Degrade]
    
    ErrorType -->|Hardware Error| HardwareError[Hardware Error Handler]
    HardwareError -->|GPIO Error| LogGPIO[Log to Serial, Skip Pin]
    HardwareError -->|PWM Error| LogPWM[Log to Serial, Continue]
    
    Return400 --> LogError[Log Error to Serial]
    Return404 --> LogError
    Clamp --> LogError
    WiFiReconnect --> LogError
    LogStorage --> LogError
    LogMemory --> LogError
    LogGPIO --> LogError
    LogPWM --> LogError
    
    LogError --> Continue[Continue Operation]
    
    style Error fill:#b85c5c
    style LogError fill:#c9a257
    style Continue fill:#4a9b6f
```

## 8.4 Logging and Monitoring

### 8.4.1 Logging Strategy

**Log Levels** (via `esp_log_level_set`):
- `ESP_LOG_NONE`: Suppress specific logs (WiFiUdp errors)
- `ESP_LOG_INFO`: Default level for application logs

**Log Format**:
```
[CATEGORY] Message
```

**Categories**:
- `[BOOT]`: Boot sequence
- `[INIT]`: Initialization
- `[WIFI]`: WiFi operations
- `[WEB]`: Web server operations
- `[WS]`: WebSocket operations
- `[OUTPUT]`: GPIO/PWM operations
- `[NVRAM]`: Storage operations
- `[CMD]`: Command execution
- `[ERROR]`: Error conditions
- `[STATUS]`: Status reports

### 8.4.2 Monitoring

**System Status**:
- Uptime: Milliseconds since boot
- Free heap: Available RAM
- CPU load: Estimated (Core 0 and Core 1)
- Flash usage: Application size
- Active outputs: Count of active outputs

**Status Endpoints**:
- `/api/status`: Full system status (JSON)
- WebSocket broadcasts: Every 2 seconds

## 8.5 Security Concepts

### 8.5.1 Current Security Posture

**Authentication**: None (local network only)

**Encryption**: None (HTTP only, no HTTPS)

**Access Control**: None (anyone on network can access)

**Rationale**: Designed for local network use. Security not critical for current use case.

### 8.5.2 Security Considerations

**WiFi Security**:
- WPA2-PSK minimum (enforced by WiFiManager)
- Password length: Minimum 8 characters

**Network Isolation**:
- Assumes trusted local network
- No internet exposure

**Future Enhancements** (see Section 11):
- HTTPS/TLS support
- User authentication
- Access control lists

## 8.6 Configuration Management

### 8.6.1 Compile-Time Configuration

**Location**: `include/config.h`

**Settings**:
- WiFi AP credentials
- Device name
- GPIO pin assignments
- Output count
- Portal trigger settings

**Rationale**: Simple, type-safe, no runtime parsing overhead.

### 8.6.2 Runtime Configuration

**Location**: NVRAM (Preferences)

**Settings**:
- WiFi credentials (SSID, password)
- Device name (custom)
- Output states (on/off, brightness, intervals)
- Output names (custom)

**Rationale**: User-configurable settings that persist across reboots.

## 8.7 Testing Strategy

### 8.7.1 Unit Testing

**Framework**: Unity

**Coverage**:
- GPIO control: 5 tests
- JSON parsing: 8 tests
- Configuration: 11 tests
- Utilities: 9 tests
- **Total**: 33 tests

**Environments**:
- Native: Development machine (fast, no hardware)
- ESP32: Actual hardware (slower, tests real GPIO)

### 8.7.2 Test Organization

**Structure**:
```
test/
├── test_config/     # Configuration validation
├── test_gpio/       # GPIO/PWM functionality
├── test_json/       # JSON API handling
└── test_utils/      # Utility functions
```

**Naming**: `test_<category>/test_<module>.cpp`

## 8.8 Code Organization Principles

### 8.8.1 Function Organization

**Grouping**: Functions organized by responsibility:
- Initialization functions
- Output control functions
- State management functions
- WiFi management functions
- Web server functions

**Naming**: `camelCase` for functions, descriptive names

### 8.8.2 Global State Management

**Pattern**: Global variables for shared state

**Examples**:
- `outputStates[]`: Current output states
- `outputBrightness[]`: Current brightness values
- `wifiConnected`: Connection status
- `customDeviceName`: Device name

**Rationale**: Embedded systems often use global state. Acceptable for single-file application.

### 8.8.3 Forward Declarations

**Pattern**: Forward declare all functions at top of file

**Rationale**: Allows functions to call each other without ordering constraints.

---

## Change Log

- **2025-11-19**: Initial documentation created

