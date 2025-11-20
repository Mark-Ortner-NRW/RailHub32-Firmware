# 1. Introduction and Goals

## 1.1 Requirements Overview

### 1.1.0 System Overview Diagram

```mermaid
graph LR
    User[End User] --> Browser[Web Browser]
    Browser -->|HTTP/WebSocket| ESP32[ESP32 Device<br/>RailHub32]
    ESP32 -->|PWM Control| Outputs[16 PWM Outputs<br/>LEDs/Relays]
    ESP32 -->|WiFi| Network[Local WiFi Network]
    ESP32 -->|State| Storage[NVRAM<br/>Preferences]
    
    style ESP32 fill:#6c9bcf
    style Outputs fill:#4a9b6f
    style Storage fill:#c9a257
```

### 1.1.1 Functional Requirements

The RailHub32 Controller is an ESP32-based IoT device designed to control multiple PWM outputs (primarily LEDs) via a web interface. Key functional requirements include:

- **Output Control**: Control up to 16 independent PWM outputs with brightness control (0-100%)
- **Web Interface**: Provide a responsive web-based control interface accessible via browser
- **WiFi Connectivity**: Support WiFi connection with automatic configuration via WiFiManager
- **State Persistence**: Save and restore output states across device reboots
- **Real-time Updates**: Provide real-time status updates via WebSocket connections
- **Output Naming**: Allow custom naming of individual outputs
- **Blink Intervals**: Support configurable blink intervals for outputs
- **Master Control**: Provide master brightness control for all active outputs

### 1.1.2 Quality Goals

| Priority | Quality Goal | Description |
|----------|-------------|-------------|
| 1 | **Usability** | Intuitive web interface with multi-language support (EN, DE, FR, IT, ZH, HI) |
| 2 | **Reliability** | Persistent state storage, automatic WiFi reconnection, graceful error handling |
| 3 | **Performance** | Responsive web interface, low-latency output control (< 100ms) |
| 4 | **Maintainability** | Well-structured code, comprehensive unit tests (33 tests), clear documentation |
| 5 | **Portability** | PlatformIO-based build system, support for native testing |

### 1.1.3 Stakeholders

| Stakeholder | Interest |
|-------------|----------|
| **End Users** | Easy setup, reliable operation, intuitive interface |
| **Developers** | Clean codebase, testability, extensibility |
| **Integrators** | API stability, clear integration points |
| **Product Owners** | Feature completeness, quality, maintainability |

## 1.2 Quality Goals

### 1.2.0 Quality Goals Overview

```mermaid
mindmap
  root((Quality Goals))
    Performance
      Response Time < 200ms
      Control Latency < 100ms
      WebSocket 2s interval
      Memory Efficiency
    Reliability
      State Persistence 100%
      WiFi Auto-Reconnect
      Error Recovery
      Extended Uptime
    Usability
      Setup < 5 minutes
      6 Languages
      Mobile Compatible
      Visual Feedback
    Maintainability
      Code Organization
      33 Unit Tests
      Documentation
      PlatformIO Build
```

### 1.2.1 Performance

- **Web Interface Response Time**: < 200ms for status requests
- **Output Control Latency**: < 100ms from command to hardware update
- **WebSocket Update Frequency**: 2-second intervals for status broadcasts
- **Memory Usage**: Efficient heap management, minimize fragmentation

### 1.2.2 Reliability

- **State Persistence**: 100% reliability for saved output states
- **WiFi Reconnection**: Automatic reconnection after network interruption
- **Error Recovery**: Graceful handling of invalid commands, network errors
- **Uptime**: Stable operation for extended periods (days/weeks)

### 1.2.3 Usability

- **Setup Time**: < 5 minutes from unboxing to first use
- **Interface Languages**: Support for 6 languages (EN, DE, FR, IT, ZH, HI)
- **Mobile Compatibility**: Responsive design for mobile devices
- **Accessibility**: Clear visual feedback, intuitive controls

### 1.2.4 Maintainability

- **Code Organization**: Modular structure, clear separation of concerns
- **Test Coverage**: 33 unit tests covering GPIO, JSON, configuration, utilities
- **Documentation**: Comprehensive architecture documentation (this document)
- **Build System**: PlatformIO for consistent builds across environments

## 1.3 Stakeholders

### 1.3.1 Primary Stakeholders

- **Model Railway Enthusiasts**: Primary end users controlling layout lighting
- **IoT Hobbyists**: Users adapting the system for other applications
- **Developers**: Contributors and maintainers of the firmware

### 1.3.2 Secondary Stakeholders

- **Hardware Manufacturers**: ESP32 board vendors
- **Library Maintainers**: Dependencies (ArduinoJson, ESPAsyncWebServer, etc.)

## 1.4 Architecture Scope

### 1.4.1 In Scope

- ESP32 firmware implementation
- Web interface (HTML/CSS/JavaScript)
- WiFi configuration and management
- Output control (GPIO/PWM)
- State persistence (NVRAM)
- WebSocket communication
- Unit testing framework

### 1.4.2 Out of Scope

- Hardware design (PCB, components)
- Mobile applications (native apps)
- Cloud integration (MQTT, cloud services)
- User authentication/authorization
- HTTPS/TLS encryption (currently HTTP only)
- OTA (Over-The-Air) updates
- External sensor integration

## 1.5 Definitions and Abbreviations

See [Section 12: Glossary](12_glossary.md) for complete definitions.

Key terms:
- **ESP32**: Espressif Systems 32-bit microcontroller with WiFi
- **PWM**: Pulse Width Modulation for brightness control
- **GPIO**: General Purpose Input/Output pins
- **NVRAM**: Non-Volatile Random Access Memory (ESP32 Preferences)
- **WiFiManager**: Library for WiFi configuration via captive portal
- **WebSocket**: Full-duplex communication protocol over TCP

## 1.6 References

- [ESP32 Documentation](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/)
- [Arduino Framework](https://www.arduino.cc/reference/en/)
- [PlatformIO Documentation](https://docs.platformio.org/)
- [arc42 Template](https://arc42.org)

---

## Change Log

- **2025-11-19**: Initial documentation created

