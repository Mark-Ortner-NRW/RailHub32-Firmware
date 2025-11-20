# 2. Architecture Constraints

## 2.1 Technical Constraints

### 2.1.0 Constraints Overview

```mermaid
graph TB
    subgraph "Hardware Constraints"
        HW1[16 PWM Channels Max]
        HW2[320 KB RAM]
        HW3[4 MB Flash]
        HW4[GPIO 6-11 Reserved]
    end
    
    subgraph "Network Constraints"
        NW1[2.4 GHz WiFi Only]
        NW2[Max 4 AP Clients]
        NW3[No 5 GHz Support]
    end
    
    subgraph "Memory Constraints"
        MEM1[Limited Heap]
        MEM2[String Efficiency Required]
        MEM3[Chunked Responses]
    end
    
    subgraph "Performance Constraints"
        PERF1[5 kHz PWM Frequency]
        PERF2[2s WebSocket Interval]
        PERF3[Single-threaded Loop]
    end
    
    subgraph "Security Constraints"
        SEC1[HTTP Only]
        SEC2[No Authentication]
        SEC3[Local Network Only]
    end
    
    style HW1 fill:#b85c5c
    style NW1 fill:#b85c5c
    style MEM1 fill:#b85c5c
    style PERF1 fill:#c9a257
    style SEC1 fill:#c9a257
```

### 2.1.1 Hardware Platform

- **Microcontroller**: ESP32 (Espressif Systems)
  - Dual-core 32-bit processor (240 MHz)
  - 320 KB SRAM
  - WiFi 802.11 b/g/n support
  - 16 PWM channels available
  - Flash memory: 4 MB (typical)

- **GPIO Limitations**:
  - Pins 6-11 are reserved for flash memory (must not be used)
  - Maximum 16 PWM outputs (hardware limit)
  - Status LED typically on GPIO 2

- **Memory Constraints**:
  - Limited heap memory (~320 KB total)
  - String operations must be memory-efficient
  - Large HTML content served via chunked responses

### 2.1.2 Software Platform

- **Framework**: Arduino Framework for ESP32
- **Build System**: PlatformIO
- **Programming Language**: C++ (C++11 standard)
- **Libraries**:
  - ESPAsyncWebServer (async HTTP server)
  - ESPAsyncWiFiManager (WiFi configuration)
  - ArduinoJson (JSON serialization)
  - WebSocketsServer (WebSocket support)
  - Preferences (NVRAM storage)

### 2.1.3 Network Constraints

- **WiFi Standards**: 802.11 b/g/n (2.4 GHz only)
- **Maximum AP Connections**: 4 simultaneous clients (ESP32 hardware limit)
- **WebSocket Port**: 81 (HTTP on port 80)
- **mDNS**: Limited to `.local` domain resolution

### 2.1.4 Performance Constraints

- **PWM Frequency**: 5 kHz (8-bit resolution)
- **WebSocket Broadcast Interval**: 2 seconds (to reduce CPU load)
- **Serial Communication**: 115200 baud
- **Upload Speed**: 921600 baud (for firmware upload)

## 2.2 Organizational Constraints

### 2.2.1 Development Process

- **Version Control**: Git-based workflow
- **Testing**: Unity test framework for unit tests
- **Documentation**: Markdown format, arc42 template
- **Code Style**: Arduino/ESP32 conventions

### 2.2.2 Team Constraints

- **Team Size**: Small development team
- **Expertise**: Embedded systems, IoT, web technologies
- **Time Constraints**: Volunteer/open-source project

### 2.2.3 Budget Constraints

- **Hardware Cost**: Target low-cost ESP32 development boards
- **Cloud Services**: No cloud dependencies (standalone operation)
- **Licensing**: Open-source compatible libraries only

## 2.3 Conventions

### 2.3.1 Coding Standards

- **Naming Conventions**:
  - Functions: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Variables: `camelCase`
  - Global variables: `camelCase` (prefixed with module if needed)

- **File Organization**:
  - Main code: `src/main.cpp`
  - Headers: `include/`
  - Tests: `test/` (organized by category)
  - Configuration: `include/config.h`

### 2.3.2 Documentation Standards

- **Architecture**: arc42 template (this document)
- **Code Comments**: Doxygen-style where applicable
- **README**: Markdown format
- **API Documentation**: Inline comments

### 2.3.3 Version Control

- **Branching**: Feature branches, main/master for stable releases
- **Commits**: Descriptive commit messages
- **Tags**: Semantic versioning (v1.0.0)

## 2.4 Legal Constraints

### 2.4.1 Licensing

- **Firmware**: Open-source license (to be determined)
- **Dependencies**: 
  - ArduinoJson: MIT License
  - ESPAsyncWebServer: LGPL-2.1
  - ESPAsyncWiFiManager: MIT License
  - WebSocketsServer: GPL-2.0
  - Unity: MIT License

### 2.4.2 Compliance

- **WiFi Regulations**: Compliance with local WiFi regulations (channel selection, power limits)
- **CE/FCC**: Hardware compliance (if applicable)
- **Data Privacy**: No personal data collection, local operation only

## 2.5 Technical Standards

### 2.5.1 Communication Protocols

- **HTTP**: HTTP/1.1 (RESTful API)
- **WebSocket**: RFC 6455 compliant
- **JSON**: RFC 7159 compliant (via ArduinoJson)
- **WiFi**: IEEE 802.11 b/g/n

### 2.5.2 Security Standards

- **Current State**: HTTP only (no encryption)
- **Future Consideration**: HTTPS/TLS support (see Section 11)
- **WiFi Security**: WPA2-PSK minimum
- **Password Requirements**: Minimum 8 characters for WiFi passwords

## 2.6 Constraints Summary

| Constraint Type | Key Limitations |
|----------------|----------------|
| **Hardware** | 16 PWM channels, 320 KB RAM, 4 MB Flash |
| **Network** | 2.4 GHz WiFi only, max 4 AP clients |
| **Memory** | Limited heap, requires efficient string handling |
| **Performance** | Single-threaded event loop, 2s WebSocket interval |
| **Security** | HTTP only (no encryption currently) |

---

## Change Log

- **2025-11-19**: Initial documentation created

