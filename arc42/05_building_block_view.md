# 5. Building Block View

## 5.1 Level 1: System Overview

The RailHub32 firmware is structured as a monolithic application with clear functional separation through functions and global state management.

```mermaid
C4Container
    title Building Block View - Level 1
    
    System(railhub32, "RailHub32 Controller", "ESP32 firmware controlling PWM outputs via web interface")
    
    System_Boundary(hardware, "Hardware Layer") {
        Container(gpio, "GPIO/PWM", "16 PWM outputs, status LED, config button")
    }
    
    System_Boundary(firmware, "Firmware Layer") {
        Container(web, "Web Server", "HTTP server, WebSocket, REST API")
        Container(wifi, "WiFi Manager", "Connection management, captive portal")
        Container(control, "Output Control", "PWM control, state management")
        Container(storage, "State Storage", "NVRAM persistence")
    }
    
    System_Boundary(client, "Client Layer") {
        Container(browser, "Web Browser", "User interface")
    }
    
    Rel(browser, web, "HTTP/WebSocket")
    Rel(web, control, "Commands")
    Rel(control, gpio, "PWM signals")
    Rel(control, storage, "Save/Load")
    Rel(wifi, web, "Network")
    
    UpdateElementStyle(railhub32, $bgColor="#6c9bcf")
```

## 5.2 Level 2: Component Decomposition

### 5.2.1 Main Application Structure

The firmware is organized into functional areas within `main.cpp`:

```
RailHub32 Firmware
├── Initialization
│   ├── Serial setup
│   ├── GPIO/PWM initialization
│   ├── WiFi Manager setup
│   └── Web server setup
├── Core Functions
│   ├── Output Control
│   │   ├── executeOutputCommand()
│   │   ├── updateBlinkingOutputs()
│   │   └── setOutputInterval()
│   ├── State Management
│   │   ├── saveOutputState()
│   │   ├── loadOutputStates()
│   │   ├── saveOutputName()
│   │   └── saveCustomParameters()
│   ├── WiFi Management
│   │   ├── initializeWiFiManager()
│   │   ├── checkConfigPortalTrigger()
│   │   └── initializeWiFi()
│   └── Web Server
│       ├── initializeWebServer()
│       ├── broadcastStatus()
│       └── webSocketEvent()
└── Main Loop
    ├── WiFi Manager loop
    ├── WebSocket loop
    ├── Status broadcasts
    └── Blink updates
```

### 5.2.2 Component Responsibilities

#### Output Control Module

**Responsibilities**:
- GPIO pin configuration
- PWM channel setup and control
- Brightness management (0-100% to 0-255 PWM)
- Blink interval handling
- Output state tracking

**Key Functions**:
- `initializeOutputs()`: Configure GPIO pins and PWM channels
- `executeOutputCommand()`: Apply output state and brightness
- `updateBlinkingOutputs()`: Handle periodic blink toggles
- `setOutputInterval()`: Configure blink interval

**Data Structures**:
- `outputPins[]`: GPIO pin assignments
- `outputStates[]`: Current on/off state
- `outputBrightness[]`: PWM values (0-255)
- `outputIntervals[]`: Blink intervals in milliseconds
- `blinkState[]`: Current blink toggle state

#### State Management Module

**Responsibilities**:
- Save/load output states to NVRAM
- Persist custom output names
- Store device configuration
- Restore state on boot

**Key Functions**:
- `saveOutputState()`: Save single output state
- `loadOutputStates()`: Restore all output states
- `saveOutputName()`: Persist custom output name
- `saveCustomParameters()`: Store device name
- `loadCustomParameters()`: Restore device name

**Storage Keys** (Preferences namespace: "railhub32"):
- `out_<index>_s`: Output state (bool)
- `out_<index>_b`: Output brightness (uint8)
- `out_<index>_i`: Blink interval (uint32)
- `out_<index>_n`: Output name (string)
- `deviceName`: Custom device name (string)

#### WiFi Management Module

**Responsibilities**:
- WiFi connection management
- Captive portal for configuration
- Credential storage and retrieval
- mDNS service registration
- Connection state monitoring

**Key Functions**:
- `initializeWiFiManager()`: Setup WiFiManager with callbacks
- `checkConfigPortalTrigger()`: Monitor config button
- `initializeWiFi()`: Fallback AP mode

**Configuration**:
- WiFiManager AP SSID: `RailHub32-Setup`
- Portal IP: `192.168.4.1`
- Trigger: GPIO 0, hold 3 seconds
- Timeout: No timeout (0 = infinite)

#### Web Server Module

**Responsibilities**:
- HTTP request handling
- WebSocket connection management
- REST API endpoints
- HTML content serving
- Real-time status broadcasts

**Key Functions**:
- `initializeWebServer()`: Setup routes and handlers
- `broadcastStatus()`: Send status to all WebSocket clients
- `webSocketEvent()`: Handle WebSocket events

**API Endpoints**:
- `GET /`: Main web interface
- `GET /api/status`: System status (JSON)
- `POST /api/control`: Control output
- `POST /api/name`: Update output name
- `POST /api/interval`: Set blink interval
- `POST /api/reset`: Reset preferences

**WebSocket**:
- Port: 81
- Broadcast interval: 2 seconds
- Message format: JSON

## 5.3 Level 3: Detailed Component View

### 5.3.1 Output Control Flow

```mermaid
sequenceDiagram
    participant Browser
    participant WebServer
    participant OutputControl
    participant GPIO
    participant Storage
    
    Browser->>WebServer: POST /api/control {pin, active, brightness}
    WebServer->>OutputControl: executeOutputCommand()
    OutputControl->>OutputControl: Validate pin and brightness
    OutputControl->>GPIO: ledcWrite(channel, pwmValue)
    OutputControl->>Storage: saveOutputState()
    OutputControl->>WebServer: Success response
    WebServer->>Browser: 200 OK
    WebServer->>Browser: WebSocket broadcast (status update)
```

### 5.3.2 State Persistence Flow

```mermaid
sequenceDiagram
    participant Boot
    participant Storage
    participant OutputControl
    participant GPIO
    
    Boot->>Storage: loadOutputStates()
    Storage->>Storage: Read from Preferences
    Storage->>OutputControl: Restore states
    OutputControl->>GPIO: Apply saved states
    Note over GPIO: Outputs restored to<br/>previous state
```

### 5.3.3 WiFi Connection Flow

```mermaid
stateDiagram-v2
    [*] --> Boot
    Boot --> LoadCredentials: Check saved WiFi
    LoadCredentials --> TryConnect: Credentials found
    LoadCredentials --> APMode: No credentials
    TryConnect --> Connected: Success
    TryConnect --> APMode: Failed/Timeout
    APMode --> PortalActive: User connects
    PortalActive --> SaveCredentials: User configures
    SaveCredentials --> Restart: Save complete
    Restart --> Boot
    Connected --> NormalOperation
    NormalOperation --> Reconnect: Connection lost
    Reconnect --> Connected: Success
    Reconnect --> APMode: Failed
```

## 5.4 File Structure

```
RailHub32 Firmware/
├── platformio.ini          # Build configuration
├── src/
│   └── main.cpp            # Main application (2400+ lines)
├── include/
│   ├── config.h            # Configuration constants
│   └── certificates.h       # SSL certificates (unused currently)
├── lib/                     # Custom libraries (empty)
└── test/
    ├── README.md
    ├── test_config/
    │   └── test_configuration.cpp
    ├── test_gpio/
    │   └── test_gpio_control.cpp
    ├── test_json/
    │   └── test_json_parsing.cpp
    └── test_utils/
        └── test_helpers.cpp
```

## 5.5 Data Flow

### 5.5.1 Command Flow

```mermaid
flowchart TD
    User[User Input<br/>Browser] --> HTTP[HTTP POST<br/>/api/control]
    HTTP --> Parse[JSON Parsing<br/>ArduinoJson]
    Parse --> Validate[Validate Parameters]
    Validate --> Execute[executeOutputCommand]
    Execute --> PWM[PWM Update<br/>ledcWrite]
    PWM --> Save[State Save<br/>Preferences]
    Save --> Broadcast[WebSocket Broadcast]
    Broadcast --> Update[Browser Update]
    
    style User fill:#6c9bcf
    style PWM fill:#4a9b6f
    style Save fill:#c9a257
    style Update fill:#6c9bcf
```

**Alternative Text Flow**:
```
User Input (Browser)
    ↓
HTTP POST /api/control
    ↓
JSON Parsing (ArduinoJson)
    ↓
executeOutputCommand()
    ↓
PWM Update (ledcWrite)
    ↓
State Save (Preferences)
    ↓
WebSocket Broadcast
    ↓
Browser Update
```

### 5.5.2 Status Flow

```mermaid
flowchart TD
    Timer[Periodic Timer<br/>2 seconds] --> Gather[Gather System Status]
    Gather --> Collect[Collect Output States]
    Collect --> Serialize[JSON Serialization<br/>ArduinoJson]
    Serialize --> Broadcast[WebSocket Broadcast<br/>broadcastTXT]
    Broadcast --> Client1[Client 1<br/>Browser]
    Broadcast --> Client2[Client 2<br/>Browser]
    Broadcast --> Client3[Client N<br/>Browser]
    Client1 --> Update1[Update UI]
    Client2 --> Update2[Update UI]
    Client3 --> Update3[Update UI]
    
    style Timer fill:#6c9bcf
    style Serialize fill:#4a9b6f
    style Broadcast fill:#c9a257
```

**Alternative Text Flow**:
```
Periodic Timer (2s)
    ↓
broadcastStatus()
    ↓
JSON Serialization
    ↓
WebSocket Broadcast
    ↓
All Connected Clients
```

## 5.6 Dependencies

### 5.6.1 External Libraries

| Library | Purpose | Version |
|---------|---------|---------|
| ArduinoJson | JSON serialization | ^7.0.4 |
| ESPAsyncWebServer | HTTP server | Git |
| AsyncTCP | TCP support | Git |
| ESPAsyncWiFiManager | WiFi configuration | Git |
| WebSocketsServer | WebSocket support | Git |
| Unity | Unit testing | ^2.6.0 |

### 5.6.2 ESP32 Framework

- **Arduino Framework**: Core ESP32 support
- **WiFi**: Built-in WiFi library
- **Preferences**: NVRAM storage
- **ESPmDNS**: mDNS service
- **Arduino Core**: GPIO, PWM, Serial

### 5.6.3 Internal Dependencies

- `config.h`: Configuration constants used throughout
- Global state: Shared between modules via global variables
- Function dependencies: Clear call hierarchy

---

## Change Log

- **2025-11-19**: Initial documentation created

