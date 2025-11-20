# 6. Runtime View

## 6.1 Runtime Scenario 1: System Initialization

This scenario describes the system startup sequence from power-on to ready state.

```mermaid
sequenceDiagram
    participant Boot
    participant Serial
    participant GPIO
    participant Storage
    participant WiFiMgr
    participant WebServer
    participant WebSocket
    
    Boot->>Serial: Initialize (115200 baud)
    Boot->>Serial: Print boot information
    Boot->>GPIO: initializeOutputs()
    GPIO->>GPIO: Configure 16 PWM channels
    Boot->>Storage: loadCustomParameters()
    Storage-->>Boot: Device name
    Boot->>Storage: loadOutputStates()
    Storage-->>Boot: Saved states
    Boot->>GPIO: Apply saved states
    Boot->>WiFiMgr: initializeWiFiManager()
    alt WiFi credentials exist
        WiFiMgr->>WiFiMgr: Connect to saved network
        WiFiMgr-->>Boot: Connected
        Boot->>WebServer: initializeWebServer()
        Boot->>WebSocket: Start on port 81
        WebServer->>WebServer: Register routes
    else No credentials
        WiFiMgr->>WiFiMgr: Start AP mode
        WiFiMgr-->>Boot: AP active
    end
    Boot->>Serial: "Setup Complete"
```

**Key Steps**:
1. Serial initialization for logging
2. GPIO/PWM setup (16 outputs)
3. Load saved configuration and states
4. Apply saved output states to hardware
5. WiFi connection attempt (or AP mode)
6. Web server initialization (if connected)
7. WebSocket server start

**Timing**: ~2-5 seconds depending on WiFi connection

## 6.2 Runtime Scenario 2: Output Control

This scenario shows how a user controls an output via the web interface.

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant WebServer
    participant OutputCtrl
    participant GPIO
    participant Storage
    participant WebSocket
    
    User->>Browser: Click toggle/change brightness
    Browser->>WebServer: POST /api/control<br/>{pin, active, brightness}
    WebServer->>WebServer: Parse JSON
    WebServer->>OutputCtrl: executeOutputCommand()
    OutputCtrl->>OutputCtrl: Validate parameters
    OutputCtrl->>GPIO: ledcWrite(channel, pwmValue)
    GPIO-->>OutputCtrl: PWM updated
    OutputCtrl->>Storage: saveOutputState()
    Storage-->>OutputCtrl: State saved
    OutputCtrl-->>WebServer: Success
    WebServer-->>Browser: 200 OK {"status":"ok"}
    WebServer->>WebSocket: broadcastStatus()
    WebSocket-->>Browser: Status update (JSON)
    Browser->>Browser: Update UI
```

**Key Steps**:
1. User interaction in browser
2. HTTP POST request with JSON payload
3. JSON parsing and validation
4. PWM hardware update
5. State persistence to NVRAM
6. HTTP response
7. WebSocket broadcast to all clients
8. UI update

**Performance**: < 100ms from click to hardware update

## 6.3 Runtime Scenario 3: Real-time Status Updates

This scenario shows the periodic status broadcast mechanism.

```mermaid
sequenceDiagram
    participant Timer
    participant Status
    participant System
    participant WebSocket
    participant Browser1
    participant Browser2
    
    loop Every 2 seconds
        Timer->>Status: Trigger broadcast
        Status->>System: Gather system info
        System-->>Status: Uptime, heap, CPU load
        Status->>System: Gather output states
        System-->>Status: All output data
        Status->>Status: Serialize to JSON
        Status->>WebSocket: broadcastTXT(json)
        WebSocket->>Browser1: Send JSON
        WebSocket->>Browser2: Send JSON
        Browser1->>Browser1: Update UI
        Browser2->>Browser2: Update UI
    end
```

**Key Steps**:
1. Timer triggers every 2 seconds
2. Gather system status (uptime, memory, CPU)
3. Collect all output states
4. Serialize to JSON
5. Broadcast to all connected WebSocket clients
6. Clients update their UI

**Frequency**: 2 seconds (configurable via `BROADCAST_INTERVAL`)

## 6.4 Runtime Scenario 4: WiFi Configuration Portal

This scenario shows the WiFi setup process via captive portal.

```mermaid
sequenceDiagram
    participant User
    participant Device
    participant WiFiMgr
    participant Portal
    participant Storage
    participant WebServer
    
    alt Trigger: Button press (3s)
        User->>Device: Hold GPIO 0 for 3s
        Device->>Storage: Clear WiFi credentials
        Device->>Device: Restart
    else Trigger: No saved credentials
        Device->>WiFiMgr: No credentials found
    end
    Device->>WiFiMgr: Start AP mode
    WiFiMgr->>WiFiMgr: Create "RailHub32-Setup" AP
    WiFiMgr->>Portal: Start captive portal
    User->>Portal: Connect to AP
    Portal->>User: Show network selection
    User->>Portal: Select network + password
    Portal->>WiFiMgr: Save credentials
    WiFiMgr->>Storage: Store WiFi credentials
    WiFiMgr->>WiFiMgr: Connect to network
    WiFiMgr->>WebServer: Initialize (if connected)
    WiFiMgr->>Device: Restart (optional)
```

**Key Steps**:
1. Trigger: Button press or no credentials
2. AP mode activation
3. Captive portal display
4. User selects WiFi network
5. Credential storage
6. Connection attempt
7. Web server initialization
8. Optional restart

## 6.5 Runtime Scenario 5: Blink Interval Handling

This scenario shows how blinking outputs are managed.

```mermaid
sequenceDiagram
    participant Loop
    participant BlinkCtrl
    participant Timer
    participant GPIO
    participant Output
    
    loop Every loop() iteration
        Loop->>BlinkCtrl: updateBlinkingOutputs()
        BlinkCtrl->>BlinkCtrl: Check each output
        alt Output active AND interval > 0
            BlinkCtrl->>Timer: Check elapsed time
            alt Interval elapsed
                Timer-->>BlinkCtrl: Time to toggle
                BlinkCtrl->>BlinkCtrl: Toggle blinkState
                alt blinkState = true
                    BlinkCtrl->>GPIO: ledcWrite(brightness)
                else blinkState = false
                    BlinkCtrl->>GPIO: ledcWrite(0)
                end
                GPIO->>Output: Update PWM
                BlinkCtrl->>BlinkCtrl: Update lastBlinkTime
            end
        else Output inactive OR interval = 0
            BlinkCtrl->>BlinkCtrl: Ensure solid state
        end
    end
```

**Key Steps**:
1. Called every loop iteration
2. Check each output for active + interval
3. Compare elapsed time to interval
4. Toggle PWM between brightness and 0
5. Update last toggle time

**Performance**: Minimal overhead, runs in main loop

## 6.6 Runtime Scenario 6: WebSocket Connection Lifecycle

This scenario shows WebSocket connection handling.

```mermaid
sequenceDiagram
    participant Browser
    participant WebSocket
    participant Server
    participant Status
    
    Browser->>WebSocket: Connect ws://device:81
    WebSocket->>Server: WStype_CONNECTED
    Server->>Status: broadcastStatus()
    Status->>Browser: Initial status (JSON)
    Browser->>Browser: Update UI
    
    loop Every 2 seconds
        Server->>Status: Periodic broadcast
        Status->>Browser: Status update
    end
    
    Browser->>WebSocket: Close connection
    WebSocket->>Server: WStype_DISCONNECTED
    Server->>Server: Cleanup client
```

**Key Steps**:
1. Client connects to WebSocket
2. Server sends initial status
3. Periodic broadcasts (2s interval)
4. Client disconnects
5. Server cleans up

## 6.7 Runtime Scenario 7: Error Handling

This scenario shows error recovery mechanisms.

```mermaid
sequenceDiagram
    participant Request
    participant WebServer
    participant Validator
    participant ErrorHandler
    
    Request->>WebServer: Invalid JSON / Missing fields
    WebServer->>Validator: Parse/Validate
    Validator-->>WebServer: Validation error
    WebServer->>ErrorHandler: Handle error
    ErrorHandler->>ErrorHandler: Log to Serial
    ErrorHandler-->>Request: 400 Bad Request
    
    Note over Request,ErrorHandler: Invalid pin number
    Request->>WebServer: POST /api/control {pin: 99}
    WebServer->>Validator: Validate pin
    Validator-->>WebServer: Pin not found
    WebServer-->>Request: 404 Not Found
    
    Note over Request,ErrorHandler: WiFi disconnection
    Request->>WebServer: Request during WiFi loss
    WebServer->>ErrorHandler: Connection lost
    ErrorHandler->>ErrorHandler: Attempt reconnection
    ErrorHandler-->>Request: Connection error
```

**Error Types**:
- Invalid JSON: 400 Bad Request
- Invalid pin: 404 Not Found
- Missing fields: 400 Bad Request
- WiFi disconnection: Automatic reconnection attempt

---

## Change Log

- **2025-11-19**: Initial documentation created

