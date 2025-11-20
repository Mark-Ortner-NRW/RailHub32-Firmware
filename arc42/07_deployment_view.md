# 7. Deployment View

## 7.1 Infrastructure Level 1: Deployment Overview

The RailHub32 Controller is deployed as a standalone embedded device with no external infrastructure dependencies.

```mermaid
C4Deployment
    title Deployment View - Infrastructure Level
    
    Deployment_Node(esp32, "ESP32 Device", "Hardware platform") {
        Container(flash, "Flash Memory", "4 MB", "Firmware storage")
        Container(ram, "SRAM", "320 KB", "Runtime memory")
        Container(nvram, "NVRAM", "Preferences", "State persistence")
    }
    
    Deployment_Node(network, "Local Network", "WiFi 802.11") {
        System(wifi, "WiFi Router", "Access point")
    }
    
    Deployment_Node(client, "Client Device", "User device") {
        Container(browser, "Web Browser", "Chrome/Firefox/Safari")
    }
    
    Rel(esp32, wifi, "WiFi connection")
    Rel(browser, esp32, "HTTP/WebSocket")
    Rel(browser, wifi, "WiFi connection")
    
    UpdateElementStyle(esp32, $bgColor="#6c9bcf")
```

## 7.2 Infrastructure Level 2: Hardware Deployment

### 7.2.1 ESP32 Device

**Hardware Requirements**:
- ESP32 development board (e.g., ESP32-DevKitC)
- Flash: Minimum 4 MB (typical)
- RAM: 320 KB SRAM
- GPIO: 16 PWM-capable pins
- Power: 5V via USB or external supply

**Physical Connections**:
- GPIO pins → External devices (LEDs, relays, etc.)
- USB → Development/debugging (optional in production)
- Power → 5V supply

### 7.2.2 Memory Layout

```mermaid
graph TB
    subgraph "ESP32 Flash Memory (4 MB)"
        Bootloader[Bootloader<br/>32 KB]
        AppPart[Application Partition<br/>~1.25 MB<br/>RailHub32 Firmware]
        OTAPart[OTA Partition<br/>~1.25 MB<br/>Unused]
        StoragePart[SPIFFS/Preferences<br/>~512 KB<br/>NVRAM Storage]
    end
    
    subgraph "Runtime Memory (SRAM)"
        Heap[Heap Memory<br/>~320 KB<br/>Dynamic Allocation]
        Stack[Stack Memory<br/>Per-task Stacks]
    end
    
    Bootloader --> AppPart
    AppPart --> OTAPart
    OTAPart --> StoragePart
    AppPart --> Heap
    AppPart --> Stack
    
    style AppPart fill:#6c9bcf
    style Heap fill:#4a9b6f
    style StoragePart fill:#c9a257
```

**Alternative Text Layout**:
```
ESP32 Flash Memory (4 MB typical)
├── Bootloader (32 KB)
├── Application Partition (~1.25 MB)
│   └── RailHub32 Firmware
├── OTA Partition (~1.25 MB) [unused]
└── SPIFFS/Preferences (~512 KB)
    └── NVRAM storage
```

**Runtime Memory**:
- **Heap**: ~320 KB total
- **Stack**: Per-task stacks
- **Usage**: 
  - Web server buffers
  - JSON serialization
  - WiFi buffers
  - String operations

## 7.3 Infrastructure Level 3: Network Deployment

### 7.3.1 Network Topology

```mermaid
graph TB
    Router[WiFi Router<br/>Access Point<br/>192.168.1.1]
    ESP32[ESP32 Device<br/>RailHub32<br/>192.168.1.100]
    Client1[Client Device 1<br/>Web Browser]
    Client2[Client Device 2<br/>Web Browser]
    Client3[Client Device 3<br/>Mobile Browser]
    
    Router <-->|WiFi 802.11 b/g/n| ESP32
    Router <-->|WiFi| Client1
    Router <-->|WiFi| Client2
    Router <-->|WiFi| Client3
    
    Client1 <-->|HTTP :80<br/>WebSocket :81| ESP32
    Client2 <-->|HTTP :80<br/>WebSocket :81| ESP32
    Client3 <-->|HTTP :80<br/>WebSocket :81| ESP32
    
    style ESP32 fill:#6c9bcf
    style Router fill:#4a9b6f
```

**Alternative ASCII Diagram**:
```
                    ┌─────────────┐
                    │ WiFi Router │
                    │  (Access    │
                    │   Point)    │
                    └──────┬──────┘
                           │
                           │ WiFi 802.11
                           │
            ┌──────────────┴──────────────┐
            │                             │
    ┌───────▼──────┐              ┌───────▼──────┐
    │   ESP32      │              │   Client     │
    │  Device      │◄─────────────┤  (Browser)  │
    │              │  HTTP/WS     │              │
    └──────────────┘              └──────────────┘
```

### 7.3.2 Network Modes

#### Station Mode (STA) - Normal Operation

**Configuration**:
- IP Address: DHCP-assigned (typically 192.168.x.x)
- Gateway: Router IP
- DNS: Router DNS or 8.8.8.8
- mDNS: `<device-name>.local`

**Access**:
- Web interface: `http://<device-ip>` or `http://<device-name>.local`
- WebSocket: `ws://<device-ip>:81`

#### Access Point Mode (AP) - Configuration

**Configuration**:
- SSID: `RailHub32-Setup` (configurable)
- IP Address: `192.168.4.1` (static)
- Gateway: `192.168.4.1`
- Subnet: `255.255.255.0`
- Max Clients: 4

**Access**:
- Web interface: `http://192.168.4.1`
- Captive portal: Automatic redirect

## 7.4 Deployment Scenarios

### 7.4.1 Development Deployment

**Environment**:
- Development machine with PlatformIO
- USB connection to ESP32
- Serial monitor for debugging

**Process**:
1. Connect ESP32 via USB
2. Configure `platformio.ini` (upload port)
3. Build: `pio run -e esp32dev`
4. Upload: `pio run -e esp32dev -t upload`
5. Monitor: `pio device monitor`

**Configuration**:
- Upload speed: 921600 baud
- Monitor speed: 115200 baud
- Debug level: INFO (configurable)

### 7.4.2 Production Deployment

**Environment**:
- Pre-configured firmware binary
- Flash tool (esptool) or OTA (future)

**Process**:
1. Flash firmware to ESP32
2. Power on device
3. Connect to `RailHub32-Setup` WiFi
4. Configure via captive portal
5. Device connects to user's WiFi
6. Access via `http://<device-name>.local`

**Configuration**:
- Default device name: `ESP32-Controller-01`
- WiFi credentials: User-configured
- Output states: Default to OFF

### 7.4.3 Testing Deployment

**Environment**:
- Native testing: Development machine
- Hardware testing: ESP32 device

**Process**:
1. **Native Tests**: `pio test -e native`
   - Runs on development machine
   - No hardware required
   - Fast execution

2. **Hardware Tests**: `pio test -e esp32dev_test`
   - Runs on ESP32
   - Requires hardware
   - Tests actual GPIO/PWM

## 7.5 Deployment Artifacts

### 7.5.1 Firmware Binary

**File**: `firmware.bin` (compiled)

**Size**: ~1.25 MB (typical)

**Components**:
- Application code
- Libraries (linked)
- Configuration (compiled-in)

### 7.5.2 Configuration

**File**: `include/config.h` (source)

**Deployment**: Compiled into firmware

**Customization**: Edit before compilation

**Settings**:
- WiFi AP credentials
- Device name
- GPIO pin assignments
- Output count

### 7.5.3 Web Interface

**Location**: Embedded in firmware (HTML string)

**Size**: ~50 KB (compressed in code)

**Deployment**: Served dynamically on each request

**Update**: Requires firmware recompilation

## 7.6 Deployment Constraints

### 7.6.1 Hardware Constraints

- **Flash Size**: Minimum 4 MB recommended
- **GPIO Availability**: 16 PWM channels maximum
- **Power**: 5V supply required
- **Temperature**: Operating range -40°C to +85°C

### 7.6.2 Network Constraints

- **WiFi Range**: Limited by ESP32 antenna and router
- **Client Limit**: 4 simultaneous AP connections
- **Bandwidth**: Sufficient for web interface (low traffic)
- **Latency**: < 100ms typical (local network)

### 7.6.3 Environment Constraints

- **Indoor Use**: Designed for indoor environments
- **Power**: Continuous operation required
- **Access**: Physical access for initial setup

## 7.7 Deployment Variants

### 7.7.1 Standard Deployment

- Single ESP32 device
- Local WiFi network
- Direct browser access
- No external services

### 7.7.2 Multiple Device Deployment

- Multiple ESP32 devices on same network
- Unique device names (mDNS)
- Independent operation
- No device-to-device communication

### 7.7.3 Isolated Network Deployment

- Dedicated WiFi network
- No internet connection required
- Standalone operation
- Local access only

## 7.8 Deployment Checklist

### Pre-Deployment

- [ ] Verify ESP32 hardware compatibility
- [ ] Flash firmware to device
- [ ] Test basic functionality (serial output)
- [ ] Verify GPIO pin assignments match hardware

### Initial Setup

- [ ] Power on device
- [ ] Connect to `RailHub32-Setup` WiFi
- [ ] Access captive portal
- [ ] Configure WiFi credentials
- [ ] Verify connection to user's network
- [ ] Test web interface access

### Post-Deployment

- [ ] Verify all outputs functional
- [ ] Test state persistence (reboot test)
- [ ] Verify WebSocket updates
- [ ] Test multi-client access
- [ ] Verify mDNS resolution (if applicable)

---

## Change Log

- **2025-11-19**: Initial documentation created

