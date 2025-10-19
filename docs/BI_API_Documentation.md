# CloneJane Healthcare Business Intelligence API

## Overview

The CloneJane Healthcare BI API provides secure, real-time access to healthcare data for business intelligence tools like Tableau, Power BI, and Looker. This RESTful API is designed specifically for analytics and reporting purposes.

## Base URL
```
https://your-domain.com/api/bi
```

## Authentication

### API Key Authentication
Include your API key in the request header:
```http
GET /api/bi/patients
Host: your-domain.com
X-API-Key: your-api-key-here
```

### OAuth 2.0 Bearer Token
Include the bearer token in the authorization header:
```http
GET /api/bi/patients
Host: your-domain.com
Authorization: Bearer your-access-token-here
```

**Required Scopes:** `bi:read`

## Rate Limiting

- **Limit:** 1000 requests per 15 minutes per API key
- **Headers:** Rate limit information is included in response headers
  - `X-RateLimit-Limit`: Request limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Reset time

## Data Formats

All responses are in JSON format with the following structure:
```json
{
  "data": [...],
  "metadata": {
    "total": 1000,
    "limit": 100,
    "offset": 0,
    "count": 100
  }
}
```

## Endpoints

### 1. API Information
**GET** `/api/bi/`

Returns API information, available endpoints, and documentation links.

**Response:**
```json
{
  "name": "CloneJane Healthcare BI API",
  "version": "1.0.0",
  "description": "REST API endpoints for Business Intelligence tools integration",
  "endpoints": {
    "patients": "/api/bi/patients",
    "appointments": "/api/bi/appointments",
    "providers": "/api/bi/providers",
    "financial": "/api/bi/financial",
    "clinical": "/api/bi/clinical"
  }
}
```

### 2. Patients Data
**GET** `/api/bi/patients`

Retrieve patient demographic and status information.

**Query Parameters:**
- `limit` (optional): Number of records to return (1-10000, default: 1000)
- `offset` (optional): Number of records to skip (default: 0)
- `fields` (optional): Comma-separated list of fields to return
- `filter` (optional): JSON string with additional filters
- `start_date` (optional): Filter by creation date (ISO 8601 format)
- `end_date` (optional): Filter by creation date (ISO 8601 format)

**Example Request:**
```http
GET /api/bi/patients?limit=500&fields=firstName,lastName,gender,age&start_date=2024-01-01T00:00:00Z
```

**Example Response:**
```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "firstName": "John",
      "lastName": "Doe",
      "age": 35,
      "gender": "male",
      "email": "john.doe@email.com",
      "phone": "+1-555-0123",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-20T14:15:00Z"
    }
  ],
  "metadata": {
    "total": 2500,
    "limit": 500,
    "offset": 0,
    "count": 500
  }
}
```

### 3. Appointments Data
**GET** `/api/bi/appointments`

Retrieve appointment scheduling and status information.

**Query Parameters:**
- `limit` (optional): Number of records to return (1-10000, default: 1000)
- `offset` (optional): Number of records to skip (default: 0)
- `start_date` (optional): Filter by appointment date (ISO 8601 format)
- `end_date` (optional): Filter by appointment date (ISO 8601 format)
- `status` (optional): Filter by status (scheduled, confirmed, completed, cancelled, no-show)

**Example Response:**
```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "appointmentDate": "2024-01-25T09:00:00Z",
      "duration": 30,
      "status": "completed",
      "type": "consultation",
      "reason": "Annual checkup",
      "patient": {
        "id": "507f1f77bcf86cd799439011",
        "firstName": "John",
        "lastName": "Doe",
        "age": 35,
        "gender": "male"
      },
      "provider": {
        "id": "507f1f77bcf86cd799439013",
        "firstName": "Dr. Jane",
        "lastName": "Smith",
        "specialty": "Internal Medicine",
        "department": "Primary Care"
      },
      "createdAt": "2024-01-20T10:30:00Z",
      "updatedAt": "2024-01-25T09:30:00Z"
    }
  ],
  "metadata": {
    "total": 5000,
    "limit": 1000,
    "offset": 0,
    "count": 1000
  }
}
```

### 4. Financial Data
**GET** `/api/bi/financial`

Retrieve payment and invoice information.

**Query Parameters:**
- `limit` (optional): Number of records to return (1-10000, default: 1000)
- `offset` (optional): Number of records to skip (default: 0)
- `start_date` (optional): Filter by transaction date (ISO 8601 format)
- `end_date` (optional): Filter by transaction date (ISO 8601 format)
- `type` (optional): Filter by type (payment, invoice, refund)

**Example Response:**
```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439014",
      "type": "payment",
      "amount": 150.00,
      "date": "2024-01-25T10:00:00Z",
      "status": "completed",
      "method": "credit_card",
      "patient": {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe"
      },
      "createdAt": "2024-01-25T10:00:00Z"
    }
  ],
  "metadata": {
    "limit": 1000,
    "offset": 0,
    "count": 856
  }
}
```

### 5. Clinical Data
**GET** `/api/bi/clinical`

Retrieve clinical assessments and treatment information.

**Query Parameters:**
- `limit` (optional): Number of records to return (1-10000, default: 1000)
- `offset` (optional): Number of records to skip (default: 0)
- `start_date` (optional): Filter by clinical event date (ISO 8601 format)
- `end_date` (optional): Filter by clinical event date (ISO 8601 format)

**Example Response:**
```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439015",
      "type": "assessment",
      "date": "2024-01-25T09:15:00Z",
      "category": "cardiovascular",
      "findings": "Normal heart rate and blood pressure",
      "severity": "normal",
      "patient": {
        "id": "507f1f77bcf86cd799439011",
        "age": 35,
        "gender": "male"
      },
      "provider": {
        "id": "507f1f77bcf86cd799439013",
        "specialty": "Internal Medicine"
      },
      "createdAt": "2024-01-25T09:15:00Z"
    }
  ],
  "metadata": {
    "limit": 1000,
    "offset": 0,
    "count": 750
  }
}
```

### 6. Operational Metrics
**GET** `/api/bi/operational/metrics`

Retrieve operational performance metrics and KPIs.

**Query Parameters:**
- `start_date` (optional): Start date for metrics (ISO 8601 format, default: 30 days ago)
- `end_date` (optional): End date for metrics (ISO 8601 format, default: now)
- `granularity` (optional): Time granularity (day, week, month, default: day)

**Example Response:**
```json
{
  "data": {
    "appointmentTrends": [
      {
        "_id": "2024-01-25",
        "totalAppointments": 45,
        "completedAppointments": 40,
        "cancelledAppointments": 3,
        "noShowAppointments": 2
      }
    ],
    "providerUtilization": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "firstName": "Dr. Jane",
        "lastName": "Smith",
        "specialty": "Internal Medicine",
        "totalAppointments": 32,
        "utilization": 80.0
      }
    ],
    "summary": {
      "totalAppointments": 1250,
      "completionRate": 89,
      "averageUtilization": 75
    }
  },
  "metadata": {
    "startDate": "2024-01-01T00:00:00Z",
    "endDate": "2024-01-31T23:59:59Z",
    "granularity": "day"
  }
}
```

### 7. Data Dictionary
**GET** `/api/bi/dictionary`

Get comprehensive data dictionary for all available entities.

**Response:**
```json
{
  "name": "CloneJane Healthcare Data Dictionary",
  "version": "1.0.0",
  "lastUpdated": "2024-01-25T12:00:00Z",
  "entities": {
    "patients": {
      "description": "Patient demographic and contact information",
      "fields": {
        "id": { "type": "string", "description": "Unique patient identifier" },
        "firstName": { "type": "string", "description": "Patient first name" },
        "age": { "type": "number", "description": "Calculated patient age" }
      }
    }
  }
}
```

### 8. Entity Schema
**GET** `/api/bi/schema/{entity}`

Get JSON schema for a specific entity.

**Path Parameters:**
- `entity`: Entity name (patients, appointments, financial, clinical, operational)

### 9. Webhook Registration
**POST** `/api/bi/webhooks`

Register webhooks for real-time data change notifications.

**Request Body:**
```json
{
  "url": "https://your-webhook-url.com/endpoint",
  "events": ["create", "update", "delete"],
  "entities": ["patients", "appointments"],
  "secret": "your-webhook-secret"
}
```

### 10. API Health Check
**GET** `/api/bi/health`

Check API status and rate limit information.

## Error Handling

The API uses standard HTTP status codes:

- **200** - Success
- **400** - Bad Request (validation errors)
- **401** - Unauthorized (invalid credentials)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **429** - Too Many Requests (rate limit exceeded)
- **500** - Internal Server Error

**Error Response Format:**
```json
{
  "error": "Error type",
  "message": "Human-readable error message",
  "details": [
    {
      "field": "fieldName",
      "message": "Field-specific error message"
    }
  ]
}
```

## Business Intelligence Tool Integration

### Tableau Integration

1. **Data Source Setup:**
   - Use "Web Data Connector" or "REST API" connection
   - Base URL: `https://your-domain.com/api/bi/`
   - Authentication: Custom HTTP Header (`X-API-Key`)

2. **Sample Connection String:**
   ```
   https://your-domain.com/api/bi/patients?limit=10000&start_date=2024-01-01T00:00:00Z
   ```

3. **Recommended Approach:**
   - Create separate data sources for each endpoint
   - Use Tableau's incremental refresh with date filters
   - Implement data blending for cross-entity analysis

### Power BI Integration

1. **Data Source Setup:**
   - Use "Web" data source in Power BI Desktop
   - Advanced options for custom headers
   - Authentication: API Key in header

2. **Power Query Example:**
   ```m
   let
     Source = Json.Document(Web.Contents("https://your-domain.com/api/bi/appointments", [
       Headers=[
         #"X-API-Key"="your-api-key-here",
         #"Content-Type"="application/json"
       ],
       Query=[
         start_date="2024-01-01T00:00:00Z",
         limit="10000"
       ]
     ])),
     data = Source[data],
     #"Converted to Table" = Table.FromList(data, Splitter.SplitByNothing(), null, null, ExtraValues.Error),
     #"Expanded Column1" = Table.ExpandRecordColumn(#"Converted to Table", "Column1", {"id", "appointmentDate", "status", "patient", "provider"})
   in
     #"Expanded Column1"
   ```

### Looker Integration

1. **Connection Setup:**
   - Use Looker's REST API connection type
   - Configure authentication with API key
   - Set up data pipeline with scheduled refreshes

2. **LookML Example:**
   ```lookml
   connection: "clonejane_bi_api"
   
   explore: patients {
     sql_table_name: (
       SELECT * FROM TABLE(
         EXTERNAL_QUERY('clonejane_api', 'SELECT * FROM patients_view')
       )
     );;
   }
   ```

## Data Refresh Strategies

### Real-time Updates
- Use webhooks for immediate notifications of data changes
- Implement incremental data loading based on `updatedAt` timestamps
- Consider rate limits when designing refresh schedules

### Batch Processing
- Schedule regular data pulls during off-peak hours
- Use date range filters to minimize data transfer
- Implement data validation and error handling

### Caching Strategy
- Implement client-side caching for reference data
- Use ETags for efficient data synchronization
- Consider CDN for static reference data

## Security Considerations

### Data Privacy
- All patient data is de-identified where possible
- Sensitive fields (SSN, detailed medical records) are excluded
- Access is logged and monitored for compliance

### Access Control
- API keys have specific permissions and expiration dates
- Rate limiting prevents abuse and ensures fair usage
- IP whitelisting available for enterprise customers

### Compliance
- HIPAA-compliant data handling and transmission
- SOC 2 Type II certified infrastructure
- Regular security audits and penetration testing

## Support and Resources

### Documentation
- Interactive API documentation: `/api/bi/docs`
- Postman collection available for download
- Sample datasets for testing and development

### Support Channels
- Email: api-support@clonejane.com
- Documentation: https://docs.clonejane.com/bi-api
- Status page: https://status.clonejane.com

### Community
- Developer forum: https://community.clonejane.com
- GitHub repository: https://github.com/clonejane/bi-samples
- Monthly office hours for integration support

## Changelog

### v1.0.0 (Current)
- Initial release with core endpoints
- Support for patients, appointments, financial, and clinical data
- OAuth 2.0 and API key authentication
- Webhook support for real-time updates
- Comprehensive data dictionary and schemas

### Upcoming Features
- Advanced filtering and aggregation capabilities
- Additional clinical data endpoints
- Enhanced webhook payload customization
- GraphQL endpoint for flexible querying
- Real-time streaming data connections