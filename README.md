# TrustDelivery Rider Portal

A mobile-first delivery management application for riders in Yaoundé, Cameroon.

## Features

### Dashboard
- **Today's Stats**: Assigned, In Transit, Completed, and Failed deliveries
- **Today's Earnings**: Total delivery fees for current day
- **Quick Actions**: View Deliveries, Start Delivery, Submit Expense, History

### Deliveries
- **Status Tabs**: Assigned, In Transit, Delivered, Failed
- **Delivery Cards**: Customer info, product, address, delivery fee
- **OTP Verification**: Complete deliveries with OTP code
- **Failure Flow**: Report failed deliveries with reasons

### Expenses
- **Categories**: Fuel, Maintenance, Parking, Phone Credit, Other
- **Receipt Upload**: Capture expense receipts
- **Status Tracking**: Pending, Approved, Rejected

### Profile & Performance
- **Rider Stats**: Total deliveries, success rate, earnings
- **Monthly Metrics**: Deliveries per day, monthly earnings
- **Motorbike Info**: Vehicle details and emergency contacts

## Tech Stack

- **Backend**: Rust (Actix-web)
- **Frontend**: React 18 + TypeScript + Vite
- **Database**: PostgreSQL (Supabase)
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query

## Prerequisites

- Rust 1.70+
- Node.js 18+
- PostgreSQL database (or Supabase account)

## Setup

### 1. Environment Variables

Backend `.env` (in `backend/` directory):

```env
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-secret-key
JWT_EXPIRATION=86400
SERVER_HOST=0.0.0.0
SERVER_PORT=8080
DEV_MODE=true
```

Frontend `.env` (in `frontend/` directory):

```env
VITE_API_URL=http://localhost:8080
VITE_DEV_MODE=true
```

### 2. Database Setup

Run migrations to create tables:

```bash
cd backend
sqlx migrate run
```

### 3. Install Dependencies

Backend:
```bash
cd backend
cargo build
```

Frontend:
```bash
cd frontend
npm install
```

## Running

### Start Both (Development)

```bash
./start-dev.sh
```

### Start Backend Only

```bash
./start-backend.sh
# or
cd backend && cargo run
```

Backend runs on http://localhost:8080

### Start Frontend Only

```bash
./start-frontend.sh
# or
cd frontend && npm run dev
```

Frontend runs on http://localhost:5173

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new rider
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Deliveries
- `GET /api/deliveries/:status` - Get deliveries by status
- `GET /api/deliveries/detail/:id` - Get delivery details
- `GET /api/deliveries/summary` - Get delivery summary
- `GET /api/deliveries/history` - Get delivery history
- `POST /api/deliveries/start/:id` - Start delivery
- `POST /api/deliveries/verify-otp` - Verify OTP
- `POST /api/deliveries/mark-failed` - Mark as failed

### Expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses` - List expenses
- `GET /api/expenses/summary` - Expense summary
- `GET /api/expenses/:id` - Expense details

### Notifications
- `GET /api/notifications` - List notifications
- `GET /api/notifications/unread` - Unread count
- `POST /api/notifications/read/:id` - Mark as read
- `POST /api/notifications/read-all` - Mark all as read

### Dashboard & Stats
- `GET /api/dashboard` - Dashboard stats
- `GET /api/stats` - Rider performance stats

## Mobile-First Design

The interface is optimized for mobile devices:
- Large touch targets (44px minimum)
- Readable text (16px base)
- Clear status colors
- Bottom navigation
- Offline-capable components

## Status Colors

| Status | Color |
|--------|-------|
| Assigned | Blue (#2563EB) |
| In Transit | Orange (#F59E0B) |
| Delivered | Green (#16A34A) |
| Failed | Red (#DC2626) |

## Project Structure

```
TrustDelivery-Rider/
├── backend/
│   ├── src/
│   │   ├── config/        # Database config
│   │   ├── handlers/      # API handlers
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/        # Data models
│   │   ├── repositories/  # Database operations
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utilities
│   ├── migrations/        # SQL migrations
│   └── Cargo.toml
├── frontend/
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # UI components
│   │   ├── hooks/         # React hooks
│   │   ├── layouts/       # Page layouts
│   │   ├── pages/         # Page components
│   │   └── types/         # TypeScript types
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Related Projects

- **TrustDelivery-Merchant**: Merchant portal
- **TrustDelivery-Admin**: Administrator portal

## License

MIT