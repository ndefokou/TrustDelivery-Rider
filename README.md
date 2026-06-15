# TrustDelivery Rider Portal

A mobile-first delivery management application for riders in the TrustDelivery ecosystem.

## Overview

TrustDelivery is a delivery accountability platform for businesses in Yaoundé. The Rider Portal enables delivery personnel to receive, execute, and complete deliveries assigned by administrators.

## Platform Role

The rider's primary responsibility is to **execute deliveries** assigned by administrators. Riders do not manage merchants or assign deliveries.

## Features

### Dashboard

- **Assigned Today**: Number of deliveries assigned for current day
- **Completed Today**: Number of successful deliveries
- **Remaining Deliveries**: Pending deliveries in queue

### Assigned Deliveries

View all deliveries assigned to you with details:

- Product description
- Customer name
- Customer phone number
- Delivery address

### Delivery Workflow

#### Start Delivery

When leaving for a delivery:

1. Select the delivery from assigned list
2. Tap "Start Delivery"
3. Status changes to **In Transit**
4. Merchant and administrator receive real-time updates

#### Successful Delivery

1. Customer receives an OTP (e.g., `5821`)
2. Customer provides OTP to rider
3. Rider enters OTP in app
4. Upon valid OTP, status becomes **Delivered**
5. Delivery closed successfully

#### Failed Delivery

If delivery cannot be completed:

1. Select a failure reason:
   - Customer Unavailable
   - Wrong Address
   - Phone Unreachable
   - Customer Refused Product
   - Other
2. Add optional notes
3. Status becomes **Failed**
4. Merchant and administrator are immediately notified

### Expense Tracking

Record daily work expenses:

- **Fuel**: Fuel costs
- **Repairs**: Motorbike repairs
- **Parking**: Parking fees
- **Other**: Miscellaneous expenses

Example: `Fuel: 3,000 FCFA`

All expenses are visible to administrators for operational reporting.

## Delivery Statuses

| Status | Description |
|--------|-------------|
| Awaiting Assignment | Delivery request pending admin assignment |
| Assigned | Assigned to rider, awaiting pickup |
| In Transit | Rider en route to customer |
| Delivered | Successfully completed |
| Failed | Could not be delivered |

## Tech Stack

_To be defined_

Recommended:
- **Frontend**: React Native / Flutter (mobile-first)
- **Backend**: Node.js / Python
- **Database**: PostgreSQL
- **Real-time**: WebSockets / push notifications

## Project Structure

```
TrustDelivery-Rider/
├── README.md
├── project.md
└── src/
    └── (to be implemented)
```

## Related Projects

- **TrustDelivery-Merchant**: Merchant portal for creating delivery requests
- **TrustDelivery-Admin**: Administrator portal for managing riders and assigning deliveries

## Future Enhancements (Version 2+)

- GPS live tracking
- Route optimization
- Delivery photo capture
- Rider earnings management
- Push notifications

## Getting Started

1. Clone repository
2. Install dependencies
3. Configure environment variables
4. Run development server

_Commands to be added once tech stack is finalized_

## Architecture

```
┌─────────────────┐
│  Rider Portal   │
│   (Mobile App)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Backend      │
│      API        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Database      │
│  (PostgreSQL)   │
└─────────────────┘
```

## License

_To be defined_