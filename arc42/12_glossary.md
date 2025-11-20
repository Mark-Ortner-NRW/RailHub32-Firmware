# 12. Glossary

## 12.1 Terms and Definitions

### A

**AP (Access Point)**
- WiFi access point mode where ESP32 creates its own network
- Used for initial configuration via captive portal
- SSID: `RailHub32-Setup` (configurable)

**Arduino Framework**
- Software framework for embedded systems
- Provides simplified API for hardware control
- Used as development framework for ESP32

**ArduinoJson**
- JSON serialization library for embedded systems
- Version 7.0.4 used in RailHub32
- Efficient memory usage, easy-to-use API

**AsyncWebServer**
- Asynchronous HTTP server library for ESP32
- Non-blocking operation
- Supports chunked responses

### B

**Blink Interval**
- Time period (in milliseconds) for output blinking
- 0 = no blinking (solid on/off)
- > 0 = output toggles at specified interval

**Boot Button**
- Physical button on ESP32 development board
- Typically connected to GPIO 0
- Used to trigger configuration portal (hold 3 seconds)

**Brightness**
- Output intensity level
- Range: 0-100% (user interface)
- Internally: 0-255 PWM value
- Controlled via PWM (Pulse Width Modulation)

### C

**Captive Portal**
- Web page that automatically opens when connecting to WiFi AP
- Used for WiFi configuration
- No manual IP configuration required

**Chunked Response**
- HTTP response method where content is sent in chunks
- Used for large HTML content to avoid large memory buffers
- Efficient for embedded systems with limited RAM

**CPU Load**
- Estimated CPU usage percentage
- Core 0: User tasks
- Core 1: WiFi/system tasks
- Calculated using heuristics (not precise)

### D

**Device Name**
- Custom name for the device
- Default: `ESP32-Controller-01`
- Configurable via WiFiManager
- Used for mDNS resolution (`<name>.local`)

**DHCP (Dynamic Host Configuration Protocol)**
- Network protocol for automatic IP address assignment
- ESP32 receives IP address from router via DHCP
- No manual IP configuration required

### E

**ESP32**
- 32-bit microcontroller with integrated WiFi
- Dual-core processor (240 MHz)
- 320 KB SRAM, 4 MB Flash (typical)
- 16 hardware PWM channels

**ESPAsyncWiFiManager**
- WiFi configuration library for ESP32
- Provides captive portal for easy setup
- Automatic credential storage
- Async (non-blocking) operation

### F

**Flash Memory**
- Non-volatile storage for firmware
- Typical size: 4 MB on ESP32
- Contains application code, bootloader, OTA partition

### G

**GPIO (General Purpose Input/Output)**
- Digital pins on ESP32
- Can be configured as input or output
- Some pins support PWM (Pulse Width Modulation)
- Pins 6-11 are reserved for flash (must not be used)

### H

**Heap**
- Dynamic memory area in RAM
- Used for dynamic allocations (strings, buffers)
- ESP32 has ~320 KB total heap
- Fragmentation can be an issue with frequent allocations

**HTTP (Hypertext Transfer Protocol)**
- Application protocol for web communication
- Used for web interface and REST API
- Port 80 (standard HTTP port)
- Current implementation: HTTP only (no HTTPS)

### I

**IP Address**
- Internet Protocol address
- Identifies device on network
- DHCP-assigned in Station mode
- Static `192.168.4.1` in AP mode

### J

**JSON (JavaScript Object Notation)**
- Data interchange format
- Used for API requests and responses
- Serialized/deserialized using ArduinoJson library
- Human-readable, lightweight

### L

**LED_PINS**
- Configuration array defining GPIO pins for outputs
- Default: `{2, 4, 5, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 12, 13, 14}`
- Maximum 16 pins (hardware limit)
- Defined in `config.h`

### M

**mDNS (Multicast DNS)**
- Protocol for local network name resolution
- Allows access via `<device-name>.local`
- Not supported on all networks/devices
- Fallback: Use IP address directly

**MAC Address**
- Media Access Control address
- Unique hardware identifier
- Used for device identification
- Format: `XX:XX:XX:XX:XX:XX`

### N

**NVRAM (Non-Volatile Random Access Memory)**
- Persistent storage that survives reboots
- ESP32 Preferences API provides NVRAM access
- Used for state persistence (output states, configuration)
- Key-value storage interface

### O

**Output**
- PWM-controlled GPIO pin
- Maximum 16 outputs
- Can be named, controlled individually
- Supports brightness (0-100%) and blink intervals

**OTA (Over-The-Air)**
- Firmware update capability via network
- Not currently implemented
- Would allow remote firmware updates
- Requires partition management

### P

**PWM (Pulse Width Modulation)**
- Technique for controlling output intensity
- Varies duty cycle to control brightness
- ESP32: 16 hardware PWM channels
- Frequency: 5 kHz, Resolution: 8-bit (0-255)

**PlatformIO**
- Cross-platform build system for embedded development
- Used for building and uploading firmware
- Manages dependencies and libraries
- Supports multiple platforms and frameworks

**Preferences**
- ESP32 API for NVRAM storage
- Key-value storage interface
- Namespace: `"railhub32"`
- Persistent across reboots

### R

**REST API**
- Representational State Transfer API
- HTTP-based API for controlling device
- Endpoints: `/api/status`, `/api/control`, `/api/name`, etc.
- JSON request/response format

### S

**Serial Monitor**
- Development/debugging interface
- UART communication at 115200 baud
- Used for logging and debugging
- Not needed in production

**SPIFFS (SPI Flash File System)**
- File system for ESP32 flash memory
- Not currently used in RailHub32
- Could be used for configuration files, logging

**SSID (Service Set Identifier)**
- WiFi network name
- AP mode: `RailHub32-Setup` (configurable)
- Station mode: User's WiFi network name

**STA (Station)**
- WiFi station mode
- ESP32 connects to existing WiFi network
- Normal operation mode
- Receives IP address via DHCP

### T

**TCP/IP**
- Transmission Control Protocol / Internet Protocol
- Network protocol stack
- Used for HTTP and WebSocket communication

### U

**Unity Test Framework**
- Unit testing framework for embedded systems
- Used for RailHub32 unit tests
- 33 tests covering GPIO, JSON, configuration, utilities
- Supports native and hardware testing

**Uptime**
- Time since last boot
- Measured in milliseconds
- Displayed in web interface
- Resets on power cycle or reset

### W

**WebSocket**
- Full-duplex communication protocol over TCP
- Used for real-time status updates
- Port 81 (separate from HTTP port 80)
- Broadcast interval: 2 seconds

**WiFi**
- Wireless networking technology
- ESP32 supports 802.11 b/g/n (2.4 GHz only)
- Two modes: Station (STA) and Access Point (AP)

**WiFiManager**
- Library for WiFi configuration
- Provides captive portal for easy setup
- Automatic credential storage
- Used in RailHub32: ESPAsyncWiFiManager

### 12.2 Abbreviations

| Abbreviation | Full Form |
|--------------|-----------|
| **AP** | Access Point |
| **API** | Application Programming Interface |
| **DHCP** | Dynamic Host Configuration Protocol |
| **GPIO** | General Purpose Input/Output |
| **HTTP** | Hypertext Transfer Protocol |
| **HTTPS** | HTTP Secure (not currently implemented) |
| **JSON** | JavaScript Object Notation |
| **LED** | Light Emitting Diode |
| **MAC** | Media Access Control |
| **mDNS** | Multicast DNS |
| **NVRAM** | Non-Volatile Random Access Memory |
| **OTA** | Over-The-Air |
| **PWM** | Pulse Width Modulation |
| **REST** | Representational State Transfer |
| **SSID** | Service Set Identifier |
| **STA** | Station |
| **TCP/IP** | Transmission Control Protocol / Internet Protocol |
| **UART** | Universal Asynchronous Receiver-Transmitter |
| **WiFi** | Wireless Fidelity |

### 12.3 Technical Terms

**Chunked HTTP Response**
- HTTP response method where content is sent in multiple chunks
- Avoids need for large memory buffers
- Used for serving large HTML content

**Captive Portal**
- Web page that automatically opens when connecting to WiFi
- Used for network configuration
- No manual IP configuration needed

**Event-Driven Architecture**
- Software architecture pattern
- System responds to events (HTTP requests, WebSocket messages)
- Non-blocking, asynchronous operation

**State Persistence**
- Saving system state to non-volatile storage
- Survives reboots and power cycles
- Implemented using ESP32 Preferences (NVRAM)

**Real-time Updates**
- Immediate status updates without polling
- Implemented via WebSocket protocol
- Broadcast interval: 2 seconds

---

## Change Log

- **2025-11-19**: Initial documentation created

