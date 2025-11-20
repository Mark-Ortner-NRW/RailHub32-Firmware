# RailHub32 Controller

> ESP32-based IoT device for controlling multiple PWM outputs via a modern web interface

[![PlatformIO](https://img.shields.io/badge/PlatformIO-Project-orange)](https://platformio.org/)
[![ESP32](https://img.shields.io/badge/ESP32-Arduino-blue)](https://www.espressif.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-33%20passing-brightgreen)](test/)

## Description

RailHub32 is a standalone IoT controller designed for model railway enthusiasts and hobbyists. It provides intuitive control of up to 16 PWM outputs (primarily LEDs) through a responsive, multi-language web interface. The device operates independently on your local network without requiring cloud services or internet connectivity.

**Key Highlights:**
- 🚂 **Model Railway Focus**: Perfect for controlling layout lighting and effects
- 🌐 **Easy Setup**: WiFi configuration via captive portal (no technical knowledge required)
- 💡 **16 PWM Outputs**: Independent brightness control (0-100%) for each output
- 🔄 **Real-time Updates**: WebSocket-based status updates every 2 seconds
- 💾 **State Persistence**: Output states saved automatically and restored on reboot
- 🌍 **Multi-language**: Interface available in 6 languages (EN, DE, FR, IT, ZH, HI)
- 📱 **Mobile Friendly**: Responsive design works on desktop and mobile devices

## Features

- ✅ **16 Independent PWM Outputs** - Control brightness (0-100%) for each output
- ✅ **Web-Based Control Interface** - Modern, responsive UI accessible from any browser
- ✅ **WiFi Configuration Portal** - Easy setup via captive portal (no manual IP configuration)
- ✅ **Real-time Status Updates** - WebSocket broadcasts system and output status
- ✅ **State Persistence** - Output states automatically saved to NVRAM
- ✅ **Custom Output Names** - Assign custom names to outputs for easy identification
- ✅ **Blink Intervals** - Configurable blink intervals for each output
- ✅ **Master Brightness Control** - Adjust all active outputs simultaneously
- ✅ **mDNS Support** - Access device via `<device-name>.local`
- ✅ **Comprehensive Testing** - 33 unit tests covering GPIO, JSON, configuration, and utilities

## Architecture Overview

RailHub32 is built on the ESP32 platform using the Arduino framework. The firmware provides a web server with REST API endpoints and WebSocket support for real-time communication.

```mermaid
flowchart TB
    subgraph "Client Layer"
        Browser[Web Browser]
    end
    
    subgraph "Network Layer"
        WiFi[WiFi Network<br/>802.11 b/g/n]
    end
    
    subgraph "ESP32 Device"
        WebServer[Web Server<br/>HTTP + WebSocket]
        WiFiMgr[WiFi Manager<br/>Captive Portal]
        OutputCtrl[Output Control<br/>PWM Management]
        Storage[NVRAM Storage<br/>State Persistence]
        GPIO[GPIO/PWM<br/>16 Outputs]
    end
    
    Browser -->|HTTP/WebSocket| WiFi
    WiFi -->|Network| WebServer
    WebServer --> OutputCtrl
    OutputCtrl --> GPIO
    OutputCtrl --> Storage
    WiFiMgr --> WiFi
    WebServer --> WiFiMgr
    
    style WebServer fill:#6c9bcf
    style OutputCtrl fill:#4a9b6f
    style GPIO fill:#c9a257
```

### Component Structure

```
RailHub32 Firmware/
├── src/
│   └── main.cpp              # Main application (~2400 lines)
├── include/
│   ├── config.h              # Configuration constants
│   └── certificates.h         # SSL certificates (unused currently)
├── test/                     # Unit tests (33 tests)
│   ├── test_config/          # Configuration tests
│   ├── test_gpio/            # GPIO/PWM tests
│   ├── test_json/             # JSON API tests
│   └── test_utils/            # Utility tests
├── arc42/                    # Architecture documentation
└── platformio.ini            # Build configuration
```

## Installation

### Prerequisites

- **Hardware**: ESP32 development board (e.g., ESP32-DevKitC)
- **Software**: 
  - [PlatformIO](https://platformio.org/) (recommended) or Arduino IDE
  - USB cable for programming
  - Web browser for interface access

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd "RailHub32 Firmware"
```

### Step 2: Install Dependencies

PlatformIO will automatically install dependencies defined in `platformio.ini`:

- ArduinoJson (^7.0.4)
- ESPAsyncWebServer
- ESPAsyncWiFiManager
- WebSocketsServer
- Unity (for testing)

### Step 3: Configure (Optional)

Edit `include/config.h` to customize:

- WiFi AP credentials
- Device name
- GPIO pin assignments
- Output count

### Step 4: Build and Upload

```bash
# Build firmware
pio run -e esp32dev

# Upload to ESP32 (adjust upload_port in platformio.ini)
pio run -e esp32dev -t upload

# Monitor serial output
pio device monitor -e esp32dev
```

### Step 5: Initial Setup

1. Power on the ESP32 device
2. Connect to WiFi network: `RailHub32-Setup`
3. Captive portal opens automatically
4. Select your WiFi network and enter password
5. Device saves credentials and restarts
6. Access web interface at device IP or `<device-name>.local`

## Usage Examples

### Web Interface

Once connected, open your browser and navigate to:
- `http://<device-ip>` (e.g., `http://192.168.1.100`)
- `http://<device-name>.local` (e.g., `http://ESP32-Controller-01.local`)

**Interface Features:**
- **Status Tab**: System information, uptime, memory usage, CPU load
- **Outputs Tab**: Individual output control with brightness and blink intervals

### REST API

#### Get System Status

```bash
curl http://<device-ip>/api/status
```

**Response:**
```json
{
  "ip": "192.168.1.100",
  "macAddress": "XX:XX:XX:XX:XX:XX",
  "uptime": 3600000,
  "freeHeap": 250000,
  "outputs": [
    {
      "pin": 2,
      "active": true,
      "brightness": 75,
      "name": "Main Lighting",
      "interval": 0
    }
  ]
}
```

#### Control Output

```bash
curl -X POST http://<device-ip>/api/control \
  -H "Content-Type: application/json" \
  -d '{
    "pin": 2,
    "active": true,
    "brightness": 100
  }'
```

#### Set Blink Interval

```bash
curl -X POST http://<device-ip>/api/interval \
  -H "Content-Type: application/json" \
  -d '{
    "pin": 2,
    "interval": 500
  }'
```

#### Update Output Name

```bash
curl -X POST http://<device-ip>/api/name \
  -H "Content-Type: application/json" \
  -d '{
    "pin": 2,
    "name": "Station Lights"
  }'
```

### WebSocket Connection

Connect to WebSocket for real-time updates:

```javascript
const ws = new WebSocket('ws://<device-ip>:81');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Status update:', data);
};
```

## Configuration

### Compile-Time Configuration

Edit `include/config.h` before building:

```cpp
// WiFi Access Point
#define AP_SSID "RailHub32-AP"
#define AP_PASSWORD "RailHub32Pass"

// Device Settings
#define DEVICE_NAME "ESP32-Controller-01"
#define MAX_OUTPUTS 16

// GPIO Pin Assignments
#define LED_PINS {2, 4, 5, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 12, 13, 14}
```

### Runtime Configuration

Configured via web interface:
- WiFi credentials (saved to NVRAM)
- Device name (saved to NVRAM)
- Output states (automatically saved)
- Output names (saved to NVRAM)
- Blink intervals (saved to NVRAM)

### Configuration Reset

**Via Button:**
- Hold GPIO 0 (boot button) for 3 seconds
- Device clears WiFi credentials and restarts in AP mode

**Via API:**
```bash
curl -X POST http://<device-ip>/api/reset
```

## API Documentation

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Main web interface (HTML) |
| `GET` | `/api/status` | System and output status (JSON) |
| `POST` | `/api/control` | Control output state/brightness (JSON) |
| `POST` | `/api/name` | Update output name (JSON) |
| `POST` | `/api/interval` | Set blink interval (JSON) |
| `POST` | `/api/reset` | Reset all saved preferences |

### WebSocket

- **URL**: `ws://<device-ip>:81`
- **Protocol**: WebSocket (RFC 6455)
- **Update Frequency**: Every 2 seconds
- **Message Format**: JSON

For detailed API documentation, see [arc42 Architecture Documentation](arc42/).

## Development

### Project Structure

```
RailHub32 Firmware/
├── src/                    # Source code
│   └── main.cpp           # Main application
├── include/                # Header files
│   ├── config.h           # Configuration
│   └── certificates.h      # SSL certificates
├── test/                   # Unit tests
│   ├── test_config/       # Configuration tests
│   ├── test_gpio/         # GPIO tests
│   ├── test_json/          # JSON tests
│   └── test_utils/         # Utility tests
├── arc42/                  # Architecture docs
└── platformio.ini         # Build config
```

### Running Tests

**Native Testing** (fast, no hardware):
```bash
pio test -e native
```

**Hardware Testing** (on ESP32):
```bash
pio test -e esp32dev_test
```

**Specific Test File**:
```bash
pio test -e native -f test_gpio_control
```

### Test Coverage

- **GPIO Control**: 5 tests
- **JSON Parsing**: 8 tests
- **Configuration**: 11 tests
- **Utilities**: 9 tests
- **Total**: 33 tests

See [test/README.md](test/README.md) for detailed test documentation.

### Code Style

- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Variables: `camelCase`
- Comments: Doxygen-style where applicable

### Debugging

**Serial Monitor:**
```bash
pio device monitor -e esp32dev
```

**Log Levels:**
- Configured in `platformio.ini` via `build_flags`
- Default: `ESP_LOG_INFO`

## Build & Run

### Build Commands

```bash
# Build for ESP32
pio run -e esp32dev

# Build for native testing
pio run -e native

# Clean build
pio run -t clean
```

### Upload to Device

```bash
# Upload firmware
pio run -e esp32dev -t upload

# Upload and monitor
pio run -e esp32dev -t upload && pio device monitor
```

### Environment Variables

Configure upload port in `platformio.ini`:
```ini
upload_port = COM9  # Windows
# upload_port = /dev/ttyUSB0  # Linux
# upload_port = /dev/cu.usbserial-*  # macOS
```

## Roadmap

### Planned Features

- [ ] HTTPS/TLS support for secure communication
- [ ] OTA (Over-The-Air) firmware updates
- [ ] User authentication and access control
- [ ] Configuration file support (runtime configuration)
- [ ] Enhanced logging system
- [ ] MQTT integration (optional)
- [ ] Scene/preset management

### Known Limitations

- HTTP only (no HTTPS) - acceptable for local network use
- Maximum 16 outputs (hardware limit)
- 2.4 GHz WiFi only (no 5 GHz)
- No user authentication (anyone on network can access)

See [arc42/11_risks_and_technical_debt.md](arc42/11_risks_and_technical_debt.md) for detailed information.

## Changelog

### Version 1.0 (Current)

- ✅ Initial release
- ✅ 16 PWM output control
- ✅ Web interface with multi-language support
- ✅ WiFi configuration via captive portal
- ✅ WebSocket real-time updates
- ✅ State persistence (NVRAM)
- ✅ Custom output names
- ✅ Blink interval support
- ✅ Master brightness control
- ✅ 33 unit tests
- ✅ Complete arc42 architecture documentation

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgements

### Libraries Used

- **[ArduinoJson](https://github.com/bblanchon/ArduinoJson)** - JSON serialization (MIT License)
- **[ESPAsyncWebServer](https://github.com/me-no-dev/ESPAsyncWebServer)** - Async HTTP server (LGPL-2.1)
- **[ESPAsyncWiFiManager](https://github.com/alanswx/ESPAsyncWiFiManager)** - WiFi configuration (MIT License)
- **[WebSocketsServer](https://github.com/Links2004/arduinoWebSockets)** - WebSocket support (GPL-2.0)
- **[Unity](https://github.com/ThrowTheSwitch/Unity)** - Unit testing framework (MIT License)

### Hardware

- **ESP32** by Espressif Systems

### Documentation

- Architecture documentation follows [arc42](https://arc42.org) template

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## Support

- **Documentation**: See [arc42/](arc42/) for architecture documentation
- **Tests**: See [test/README.md](test/README.md) for testing information
- **Issues**: Open an issue on GitHub for bug reports or feature requests

## Assumptions & Questions

The following assumptions were made when creating this README:

1. **Hardware Platform**: Assumes standard ESP32-DevKitC or compatible board
2. **Network Environment**: Assumes typical home/office WiFi network
3. **Use Case**: Primary use case is model railway lighting control, but system is generic
4. **License**: Assumes MIT License (to be confirmed)
5. **Repository URL**: Placeholder used for clone command (to be updated)

**Questions for Clarification:**
- What is the exact repository URL?
- What is the preferred license (currently assumed MIT)?
- Are there any specific hardware requirements or recommendations?
- Is there a preferred contribution workflow or code of conduct?

---

**Made with ❤️ by innoMO**

