# 3. System Scope and Context

## 3.1 Business Context

The RailHub32 Controller is a standalone IoT device for controlling PWM outputs (primarily LEDs) in model railway and other hobby applications. It operates independently without cloud dependencies, providing local network control via WiFi.

## 3.2 System Scope

### 3.2.1 System Boundary

The RailHub32 system includes:

- **ESP32 Firmware**: Core control logic, web server, WiFi management
- **Web Interface**: HTML/CSS/JavaScript frontend served by the device
- **Hardware Abstraction**: GPIO/PWM control layer
- **State Management**: NVRAM persistence for configuration and states

### 3.2.2 Out of Scope

- **Hardware Design**: PCB layout, component selection (external)
- **Cloud Services**: No cloud connectivity or remote access
- **Mobile Apps**: Native mobile applications
- **User Authentication**: No user accounts or access control
- **OTA Updates**: Over-the-air firmware updates (future consideration)

## 3.3 Context Diagram

```mermaid
C4Context
    title System Context Diagram - RailHub32 Controller
    
    Person(user, "End User", "Controls outputs via web browser")
    System(railhub32, "RailHub32 Controller", "ESP32-based IoT device controlling PWM outputs")
    System_Ext(wifi, "WiFi Network", "Local 802.11 network")
    System_Ext(serial, "Serial Monitor", "Development/debugging interface")
    
    Rel(user, railhub32, "Controls via", "HTTP/WebSocket")
    Rel(railhub32, wifi, "Connects to", "WiFi 802.11")
    Rel(railhub32, serial, "Logs to", "115200 baud")
    
    UpdateElementStyle(railhub32, $bgColor="#6c9bcf", $fontColor="#fff")
```

## 3.4 Technical Context

### 3.4.1 External Systems and Interfaces

#### WiFi Network
- **Type**: IEEE 802.11 b/g/n (2.4 GHz)
- **Role**: Provides network connectivity for web interface access
- **Protocol**: TCP/IP
- **Configuration**: Via WiFiManager captive portal or saved credentials

#### Web Browser
- **Type**: Standard web browser (Chrome, Firefox, Safari, Edge)
- **Role**: User interface for controlling outputs
- **Protocols**: HTTP (port 80), WebSocket (port 81)
- **Requirements**: JavaScript enabled, modern browser (ES6+)

#### Serial Monitor (Development)
- **Type**: Serial communication interface
- **Role**: Debugging, logging, development
- **Protocol**: UART, 115200 baud
- **Usage**: Development and troubleshooting only

### 3.4.2 Hardware Interfaces

#### GPIO Pins
- **Type**: Digital I/O pins with PWM capability
- **Count**: Up to 16 outputs
- **Configuration**: Defined in `config.h` (LED_PINS)
- **Function**: Control external devices (LEDs, relays, etc.)

#### Status LED
- **Type**: Built-in LED (typically GPIO 2)
- **Function**: Visual status indication (boot, WiFi connection, config mode)

#### Config Button
- **Type**: GPIO 0 (boot button on most ESP32 boards)
- **Function**: Trigger WiFi configuration portal (hold 3 seconds)

## 3.5 System Interfaces

### 3.5.1 HTTP API

**Base URL**: `http://<device-ip>/`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main web interface (HTML) |
| `/api/status` | GET | System and output status (JSON) |
| `/api/control` | POST | Control output state/brightness (JSON) |
| `/api/name` | POST | Update output name (JSON) |
| `/api/interval` | POST | Set output blink interval (JSON) |
| `/api/reset` | POST | Reset all saved preferences |
| `/favicon.ico` | GET | Favicon (returns 204 No Content) |

### 3.5.2 WebSocket Interface

**URL**: `ws://<device-ip>:81/`

- **Purpose**: Real-time status updates
- **Protocol**: WebSocket (RFC 6455)
- **Update Frequency**: Every 2 seconds
- **Message Format**: JSON
- **Events**: Status broadcasts, connection/disconnection

### 3.5.3 WiFi Configuration

**Mode**: Access Point (AP) or Station (STA)

- **AP Mode**: 
  - SSID: `RailHub32-Setup` (configurable)
  - IP: `192.168.4.1`
  - Portal: Captive portal for WiFi configuration

- **STA Mode**:
  - Connects to user's WiFi network
  - IP: Assigned by DHCP
  - mDNS: `<device-name>.local`

## 3.6 Interaction Scenarios

### 3.6.1 Initial Setup

1. Device boots in AP mode (if no saved WiFi credentials)
2. User connects to `RailHub32-Setup` WiFi network
3. Captive portal opens automatically
4. User selects WiFi network and enters password
5. Device saves credentials and restarts
6. Device connects to user's WiFi network
7. Web interface accessible at device IP or `<device-name>.local`

### 3.6.2 Normal Operation

1. User opens web browser
2. Navigates to device IP or mDNS name
3. Web interface loads (HTML/CSS/JavaScript)
4. WebSocket connection established
5. User controls outputs via interface
6. Commands sent via HTTP POST to `/api/control`
7. Status updates received via WebSocket every 2 seconds
8. Output states saved to NVRAM automatically

### 3.6.3 Configuration Reset

1. User holds config button (GPIO 0) for 3 seconds
2. Device clears saved WiFi credentials
3. Device restarts
4. Device enters AP mode for reconfiguration

## 3.7 System Boundaries and Responsibilities

### 3.7.1 RailHub32 Responsibilities

- ✅ WiFi connection management
- ✅ Web server operation
- ✅ Output control (GPIO/PWM)
- ✅ State persistence (NVRAM)
- ✅ Real-time status updates
- ✅ Configuration management

### 3.7.2 External Responsibilities

- ❌ WiFi network infrastructure (router, access point)
- ❌ Web browser rendering and JavaScript execution
- ❌ Hardware components (LEDs, power supply)
- ❌ Network security (firewall, network isolation)

---

## Change Log

- **2025-11-19**: Initial documentation created

