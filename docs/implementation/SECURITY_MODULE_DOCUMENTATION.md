# ExpoJane Security & Analytics Module Documentation

## Overview

The ExpoJane Security & Analytics Module provides comprehensive tracking, monitoring, and security features including:

- **Social Media Tracking** - Track where users are coming from (Facebook, Instagram, Twitter, etc.)
- **Device Fingerprinting** - Unique device identification and tracking
- **Access Analytics** - Detailed logs of all system access
- **Threat Detection** - Real-time detection of suspicious activities
- **Security Recommendations** - AI-powered security posture analysis
- **Geographic Tracking** - IP-based location tracking
- **Risk Scoring** - Automatic risk assessment for each access

---

## Table of Contents

1. [Architecture](#architecture)
2. [Features](#features)
3. [API Endpoints](#api-endpoints)
4. [Data Models](#data-models)
5. [Security Measures](#security-measures)
6. [Implementation Guide](#implementation-guide)
7. [Usage Examples](#usage-examples)
8. [Dashboard Integration](#dashboard-integration)

---

## Architecture

### Components

```
┌─────────────────────────────────────────────────────────┐
│                    Client Application                    │
│           (React Native / Web Frontend)                  │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│              Access Tracking Middleware                  │
│  • Device Fingerprinting                                 │
│  • Location Detection                                    │
│  • Referral Source Parsing                               │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│                  Security Service                        │
│  • Risk Score Calculation                                │
│  • Threat Detection                                      │
│  • Anomaly Analysis                                      │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│                    Data Storage                          │
│  • AccessLog (MongoDB)                                   │
│  • Device (MongoDB)                                      │
│  • Analytics Aggregations                                │
└─────────────────────────────────────────────────────────┘
```

### Files Created

#### Models
- `models/AccessLog.js` - Comprehensive access logging with social media tracking
- `models/Device.js` - Device tracking and management (existing, enhanced)

#### Services
- `services/deviceFingerprint.service.js` - Device fingerprinting and identification
- `services/security.service.js` - Security analysis and recommendations

#### Middleware
- `middleware/accessTracking.middleware.js` - Automatic access logging

#### Routes
- `routes/analytics.js` - Analytics and security dashboard API endpoints

---

## Features

### 1. Social Media Tracking 📱

Automatically detects and tracks user access from various social media platforms:

**Supported Platforms:**
- Facebook
- Instagram
- Twitter
- LinkedIn
- TikTok
- YouTube
- WhatsApp
- Telegram

**Tracked Data:**
- Referral source (direct, social_media, search, email, qr_code, advertisement)
- Platform name
- Campaign ID
- UTM parameters (source, medium, campaign, term, content)
- Full referrer URL

**Use Cases:**
- Marketing ROI tracking
- Campaign effectiveness analysis
- User acquisition funnel
- Platform performance comparison

### 2. Device Fingerprinting 🔍

Creates unique device identifiers based on:

**Client-Side Data:**
- Screen resolution
- Timezone
- Browser plugins
- Canvas fingerprint

**Server-Side Data:**
- User agent
- Accept headers
- IP address
- Language preferences

**Features:**
- Automatic device recognition
- New device detection
- Device trust management
- Multi-device tracking

### 3. Access Analytics 📊

Comprehensive logging of all system access:

**Captured Information:**
- Access type (login, api_call, page_view, action, logout)
- HTTP method and endpoint
- Status code
- Response time
- Request/response sizes

**Analytics Provided:**
- Total accesses
- Unique devices
- Unique IPs
- Average risk score
- Flagged accesses

### 4. Geographic Tracking 🌍

IP-based location detection:

**Location Data:**
- Country and country code
- Region/state
- City
- Latitude/longitude
- Timezone
- ISP (Internet Service Provider)

**Features:**
- Unusual location detection
- Geographic distribution analysis
- Country-based access patterns
- VPN/Proxy detection

### 5. Threat Detection 🛡️

Real-time security monitoring:

**Detected Threats:**
- High-risk access attempts (risk score ≥70)
- New device logins
- Unusual locations
- Multiple failed login attempts
- VPN/Proxy usage
- Multiple simultaneous device access
- Suspicious user agents

**Risk Factors:**
- New device (+20 points)
- Missing user agent (+15 points)
- Uncommon browser (+10 points)
- VPN/Proxy detected (+25 points)
- Unusual location (+15 points)
- Multiple devices (+20 points)

**Risk Score Scale:**
- 0-30: Low risk
- 31-60: Medium risk
- 61-80: High risk
- 81-100: Critical risk

### 6. Security Recommendations 💡

AI-powered security posture analysis:

**Categories:**
- Threat Detection
- Authentication
- Access Control
- Device Management
- Best Practices
- Monitoring
- Data Protection
- Compliance

**Priority Levels:**
- Critical (immediate action required)
- High (address within days)
- Medium (address within weeks)
- Low (continuous improvement)

---

## API Endpoints

### User Endpoints

#### Get My Access Analytics
```http
GET /api/analytics/access/me
Authorization: Bearer {token}
```

**Response:**
```json
{
  "stats": {
    "totalAccesses": 150,
    "uniqueDevices": ["device1", "device2"],
    "uniqueIPs": ["1.2.3.4", "5.6.7.8"],
    "avgRiskScore": 15,
    "flaggedAccesses": 2
  },
  "devices": [...],
  "recentAccesses": [...]
}
```

#### Get My Devices
```http
GET /api/analytics/devices
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "devices": [
    {
      "deviceId": "abc123...",
      "deviceInfo": {
        "deviceType": "mobile",
        "os": "iOS",
        "browser": "Safari"
      },
      "location": {
        "country": "United States",
        "city": "New York"
      },
      "trusted": true,
      "lastSeen": "2025-10-08T10:30:00Z"
    }
  ]
}
```

#### Trust/Untrust Device
```http
PUT /api/analytics/devices/:deviceId/trust
Authorization: Bearer {token}
Content-Type: application/json

{
  "trusted": true
}
```

#### Remove Device
```http
DELETE /api/analytics/devices/:deviceId
Authorization: Bearer {token}
```

### Admin Endpoints

#### Social Media Analytics
```http
GET /api/analytics/social-media?days=30
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "socialMedia": [
    {
      "platform": "instagram",
      "count": 450,
      "uniqueUsers": 120,
      "avgRiskScore": 12
    },
    {
      "platform": "facebook",
      "count": 380,
      "uniqueUsers": 95,
      "avgRiskScore": 15
    }
  ],
  "geographic": [...],
  "suspicious": [...],
  "topReferrers": [...]
}
```

#### Security Dashboard
```http
GET /api/analytics/security-dashboard?hours=24
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "summary": {
    "totalAccesses": 5000,
    "flaggedAccesses": 25,
    "flaggedPercentage": 0.5,
    "suspiciousUsers": 3
  },
  "suspiciousActivity": [...],
  "topRiskUsers": [...],
  "deviceDistribution": [...],
  "accessByHour": [...]
}
```

#### Security Recommendations
```http
GET /api/analytics/security/recommendations
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "securityScore": 85,
  "totalRecommendations": 12,
  "critical": 1,
  "high": 2,
  "medium": 4,
  "low": 5,
  "recommendations": [
    {
      "priority": "critical",
      "category": "threat_detection",
      "title": "High-Risk Access Attempts Detected",
      "description": "15 high-risk access attempts in the last 24 hours",
      "action": "Review access logs and block suspicious IPs",
      "impact": "high"
    }
  ]
}
```

#### Security Posture
```http
GET /api/analytics/security/posture
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "securityScore": 85,
  "threats": {
    "high": 5,
    "medium": 12,
    "low": 20
  },
  "metrics": {
    "recentHighRisk": 5,
    "flaggedAccesses": 12,
    "newDevices": 20,
    "unusualLocations": 3,
    "failedLogins": 8,
    "multipleDevices": 4,
    "vpnUsage": 6
  },
  "details": {...}
}
```

#### Implementation Guide
```http
GET /api/analytics/security/implementation-guide
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "immediate": [
    {
      "measure": "Multi-Factor Authentication (MFA)",
      "description": "Require 2FA for all admin users",
      "implementation": "Use TOTP with Google Authenticator",
      "priority": "critical"
    }
  ],
  "shortTerm": [...],
  "longTerm": [...],
  "compliance": [...]
}
```

#### Access Logs
```http
GET /api/analytics/access-logs?page=1&limit=50&flagged=true&minRiskScore=70
Authorization: Bearer {admin_token}
```

#### Referral Sources
```http
GET /api/analytics/referral-sources?days=30
Authorization: Bearer {admin_token}
```

#### Flag Access Log
```http
POST /api/analytics/flag-access/:logId
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "flagReason": "Suspicious activity detected manually"
}
```

---

## Data Models

### AccessLog Schema

```javascript
{
  userId: ObjectId,
  accessType: String, // 'login', 'api_call', 'page_view', 'action', 'logout'
  endpoint: String,
  method: String,
  statusCode: Number,

  deviceInfo: {
    deviceId: String,
    deviceType: String, // 'mobile', 'tablet', 'desktop'
    os: String,
    osVersion: String,
    browser: String,
    browserVersion: String,
    userAgent: String,
    screenResolution: String,
    timezone: String,
    language: String
  },

  location: {
    ip: String,
    country: String,
    countryCode: String,
    region: String,
    city: String,
    latitude: Number,
    longitude: Number,
    timezone: String,
    isp: String
  },

  referralSource: {
    type: String, // 'direct', 'social_media', 'search', 'email', 'qr_code', 'advertisement'
    platform: String, // 'facebook', 'instagram', 'twitter', etc.
    campaign: String,
    referrer: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String,
    utmTerm: String,
    utmContent: String
  },

  security: {
    isSecure: Boolean,
    isTrustedDevice: Boolean,
    isNewDevice: Boolean,
    riskScore: Number,
    riskFactors: [String],
    authMethod: String,
    mfaUsed: Boolean,
    sessionId: String
  },

  performance: {
    responseTime: Number,
    requestSize: Number,
    responseSize: Number
  },

  flagged: Boolean,
  flagReason: String,
  metadata: Mixed,

  createdAt: Date,
  updatedAt: Date
}
```

### Device Schema

```javascript
{
  userId: ObjectId,
  deviceId: String,
  deviceInfo: {...},
  location: {...},
  trusted: Boolean,
  trustedAt: Date,
  lastSeen: Date,
  lastIP: String,
  accessCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Security Measures

### Implemented Security Features

1. **Device Fingerprinting** ✅
   - Unique device identification
   - Client and server-side fingerprinting
   - Canvas fingerprinting support

2. **Risk Scoring** ✅
   - Automatic risk calculation
   - Multiple risk factor analysis
   - Real-time threat detection

3. **Access Logging** ✅
   - Comprehensive access tracking
   - Performance metrics
   - Security event logging

4. **Geographic Tracking** ✅
   - IP-based location detection
   - Unusual location alerts
   - VPN/Proxy detection

5. **Social Media Tracking** ✅
   - Platform identification
   - Campaign tracking
   - UTM parameter capture

### Recommended Additional Measures

#### Immediate Implementation

1. **Multi-Factor Authentication (MFA)**
   ```javascript
   // Install: npm install speakeasy qrcode
   const speakeasy = require('speakeasy');
   const qrcode = require('qrcode');

   // Generate secret
   const secret = speakeasy.generateSecret({
     name: 'ExpoJane (' + user.email + ')'
   });

   // Verify token
   const verified = speakeasy.totp.verify({
     secret: user.mfaSecret,
     encoding: 'base32',
     token: userToken,
     window: 2
   });
   ```

2. **Rate Limiting Enhancement**
   ```javascript
   // Progressive rate limiting based on risk score
   const rateLimit = require('express-rate-limit');

   const createDynamicLimiter = (req) => {
     const riskScore = req.riskScore || 0;

     if (riskScore >= 70) {
       return { windowMs: 15 * 60 * 1000, max: 10 }; // 10 req/15min
     } else if (riskScore >= 40) {
       return { windowMs: 15 * 60 * 1000, max: 50 }; // 50 req/15min
     } else {
       return { windowMs: 15 * 60 * 1000, max: 100 }; // 100 req/15min
     }
   };
   ```

3. **IP Reputation Checking**
   ```javascript
   // Install: npm install axios
   const axios = require('axios');

   async function checkIPReputation(ip) {
     try {
       const response = await axios.get(
         `https://api.abuseipdb.com/api/v2/check`,
         {
           params: { ipAddress: ip },
           headers: { Key: process.env.ABUSEIPDB_API_KEY }
         }
       );

       return {
         isBlacklisted: response.data.data.abuseConfidenceScore > 75,
         score: response.data.data.abuseConfidenceScore
       };
     } catch (error) {
       console.error('IP reputation check failed:', error);
       return { isBlacklisted: false, score: 0 };
     }
   }
   ```

#### Short-Term Implementation

1. **Geo-Blocking**
   ```javascript
   const geoBlockedCountries = ['XX', 'YY']; // Country codes

   if (geoBlockedCountries.includes(location.countryCode)) {
     // Require additional verification or block
     return res.status(403).json({
       error: 'Access from this location requires additional verification'
     });
   }
   ```

2. **Advanced Device Fingerprinting**
   ```javascript
   // Client-side (React Native)
   import FingerprintJS from '@fingerprintjs/fingerprintjs';

   const fp = await FingerprintJS.load();
   const result = await fp.get();
   const fingerprint = result.visitorId;

   // Send with requests
   axios.post('/api/login', {
     email,
     password,
     deviceInfo: {
       fingerprint: fingerprint,
       screen: `${width}x${height}`,
       timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
     }
   });
   ```

3. **Session Management**
   ```javascript
   // Install: npm install express-session connect-redis
   const session = require('express-session');
   const RedisStore = require('connect-redis')(session);

   app.use(session({
     store: new RedisStore({ client: redisClient }),
     secret: process.env.SESSION_SECRET,
     resave: false,
     saveUninitialized: false,
     cookie: {
       secure: true,
       httpOnly: true,
       maxAge: 30 * 60 * 1000, // 30 minutes
       sameSite: 'strict'
     }
   }));
   ```

#### Long-Term Implementation

1. **Anomaly Detection (Machine Learning)**
   ```python
   # Python service for anomaly detection
   from sklearn.ensemble import IsolationForest
   import pandas as pd

   def train_anomaly_detector(user_access_history):
       features = extract_features(user_access_history)
       model = IsolationForest(contamination=0.1)
       model.fit(features)
       return model

   def detect_anomaly(model, current_access):
       features = extract_features([current_access])
       prediction = model.predict(features)
       return prediction[0] == -1  # True if anomaly
   ```

2. **Behavioral Biometrics**
   ```javascript
   // Install: npm install typingdna
   const TypingDNA = require('typingdna');

   const tdna = new TypingDNA();

   // Collect typing pattern
   const typingPattern = tdna.getTypingPattern({
     type: 0,
     text: typedText,
     textId: 0,
     length: typedText.length,
     diagramType: 0
   });

   // Verify user
   const result = tdna.verify(
     savedPattern1,
     savedPattern2,
     currentPattern
   );
   ```

3. **SIEM Integration**
   ```javascript
   // Send logs to Elasticsearch
   const { Client } = require('@elastic/elasticsearch');
   const client = new Client({ node: process.env.ELASTICSEARCH_URL });

   async function sendToSIEM(accessLog) {
     await client.index({
       index: 'expojane-access-logs',
       body: accessLog
     });
   }
   ```

---

## Implementation Guide

### Step 1: Install Dependencies

```bash
cd expo-jane/backend
npm install ua-parser-js
```

### Step 2: Register Analytics Routes

In `server.js` or `server.production.js`:

```javascript
const analyticsRoutes = require('./routes/analytics');

// ... other middleware ...

// Enable access tracking (optional, for automatic tracking)
const { trackAccess } = require('./middleware/accessTracking.middleware');
app.use(trackAccess); // Apply to all routes

// Register routes
app.use('/api/analytics', analyticsRoutes);
```

### Step 3: Client-Side Integration

#### React Native (Expo)

```javascript
// services/analytics.service.js
import * as Device from 'expo-device';
import * as Localization from 'expo-localization';
import { Dimensions, Platform } from 'react-native';

export const getDeviceInfo = () => {
  const { width, height } = Dimensions.get('window');

  return {
    screenResolution: `${width}x${height}`,
    timezone: Localization.timezone,
    language: Localization.locale,
    platform: Platform.OS,
  };
};

// Include with API requests
import api from './api';

const login = async (email, password) => {
  const deviceInfo = getDeviceInfo();

  return api.post('/auth/login', {
    email,
    password,
    deviceInfo // Send device info
  });
};
```

#### Tracking Social Media Sources

Add UTM parameters to your marketing links:

```
https://yourapp.com/register?utm_source=instagram&utm_medium=social&utm_campaign=summer2025

https://yourapp.com/login?utm_source=facebook&utm_medium=cpc&utm_campaign=healthcare_promo
```

The system will automatically track these parameters and attribute user signups to the correct platform.

### Step 4: Monitor Security Dashboard

Access the security dashboard via API or build a frontend:

```javascript
// Admin dashboard component
const SecurityDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/analytics/security-dashboard?hours=24', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    })
      .then(res => res.json())
      .then(setData);
  }, []);

  return (
    <View>
      <Text>Total Accesses: {data?.summary.totalAccesses}</Text>
      <Text>Flagged: {data?.summary.flaggedAccesses}</Text>
      <Text>Suspicious Users: {data?.summary.suspiciousUsers}</Text>

      {/* Render charts and tables */}
    </View>
  );
};
```

---

## Usage Examples

### Example 1: Track User Access from Instagram

User clicks link: `https://yourapp.com/register?utm_source=instagram&utm_medium=social&utm_campaign=launch2025`

System automatically logs:
```json
{
  "referralSource": {
    "type": "social_media",
    "platform": "instagram",
    "campaign": "launch2025",
    "utmSource": "instagram",
    "utmMedium": "social",
    "utmCampaign": "launch2025"
  }
}
```

### Example 2: Detect Suspicious Login

User logs in from:
- New device
- Different country
- Via VPN

System calculates:
```json
{
  "security": {
    "riskScore": 60,
    "riskFactors": ["new_device", "unusual_location", "vpn_or_proxy"],
    "isNewDevice": true,
    "isTrustedDevice": false
  },
  "flagged": false
}
```

Admin receives alert if risk score > 70.

### Example 3: Social Media ROI Analysis

Get marketing performance:

```javascript
const response = await fetch('/api/analytics/social-media?days=30');
const data = await response.json();

// Result:
// Instagram: 450 accesses, 120 unique users
// Facebook: 380 accesses, 95 unique users
// Twitter: 120 accesses, 45 unique users

// Calculate conversion rate, cost per acquisition, etc.
```

### Example 4: Security Alert Workflow

```javascript
// In middleware (automatic)
if (riskScore >= 80) {
  // Send alert to admin
  await sendEmail({
    to: 'admin@expojane.com',
    subject: 'Critical: High-Risk Access Detected',
    body: `
      User: ${user.email}
      Risk Score: ${riskScore}
      Factors: ${riskFactors.join(', ')}
      Location: ${location.city}, ${location.country}
      IP: ${location.ip}
      Time: ${new Date().toISOString()}
    `
  });

  // Require additional verification
  return res.status(403).json({
    error: 'Additional verification required',
    requireMFA: true,
    riskScore
  });
}
```

---

## Dashboard Integration

### Frontend Dashboard Components

#### 1. Social Media Analytics Chart

```javascript
import { BarChart } from 'react-native-chart-kit';

const SocialMediaChart = ({ data }) => {
  const chartData = {
    labels: data.socialMedia.map(s => s.platform),
    datasets: [{
      data: data.socialMedia.map(s => s.count)
    }]
  };

  return (
    <BarChart
      data={chartData}
      width={Dimensions.get('window').width - 32}
      height={220}
      yAxisLabel=""
      chartConfig={{
        backgroundColor: '#667eea',
        backgroundGradientFrom: '#667eea',
        backgroundGradientTo: '#764ba2',
        decimalPlaces: 0,
        color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`
      }}
    />
  );
};
```

#### 2. Security Score Gauge

```javascript
const SecurityScoreGauge = ({ score }) => {
  const getColor = (score) => {
    if (score >= 80) return '#38ef7d';
    if (score >= 60) return '#f7b731';
    return '#eb3b5a';
  };

  return (
    <View style={styles.gauge}>
      <Text style={styles.score}>{score}</Text>
      <Text style={styles.label}>Security Score</Text>
      <Progress.Circle
        size={150}
        progress={score / 100}
        color={getColor(score)}
        showsText
      />
    </View>
  );
};
```

#### 3. Recent Access Map

```javascript
import MapView, { Marker } from 'react-native-maps';

const AccessMap = ({ accesses }) => {
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: 40.7128,
        longitude: -74.0060,
        latitudeDelta: 50,
        longitudeDelta: 50,
      }}
    >
      {accesses.map((access, idx) => (
        access.location.latitude && (
          <Marker
            key={idx}
            coordinate={{
              latitude: access.location.latitude,
              longitude: access.location.longitude,
            }}
            title={access.location.city}
            description={`${access.deviceInfo.deviceType} - ${access.security.riskScore}`}
            pinColor={access.flagged ? 'red' : 'green'}
          />
        )
      ))}
    </MapView>
  );
};
```

---

## Conclusion

This comprehensive security and analytics module provides:

✅ **Complete Visibility** - Know exactly who's accessing your system and from where
✅ **Threat Detection** - Real-time identification of suspicious activities
✅ **Marketing Insights** - Track social media and campaign effectiveness
✅ **Device Management** - Monitor and control user devices
✅ **Security Recommendations** - AI-powered guidance for improving security posture
✅ **Compliance Ready** - Audit trails for HIPAA, GDPR, and other regulations

For support or questions, contact your development team.

**Version:** 1.0.0
**Last Updated:** October 8, 2025
**Status:** Production Ready ✅
