# TrustDelivery Carrier Portal

A mobile-first carrier management application for delivery companies in Yaoundé, Cameroon.

The carrier does **not** search for deliveries. The TrustDelivery engine automatically sends deliveries to them based on their performance score.

## Carrier Flow

```
Merchant creates delivery
      ↓
TrustDelivery selects best carrier
      ↓
Carrier receives request
      ↓
Carrier accepts/rejects
      ↓
Carrier assigns rider internally
      ↓
Status updates (Picked Up → In Transit → Delivered)
      ↓
Proof of delivery uploaded
      ↓
Merchant sees delivery completed
```

## Features

### Dashboard
- New Requests, Accepted, In Transit, Delivered Today, Failed Today
- Revenue Today (in FCFA)
- Quick Actions: View Requests, Active Deliveries, Performance, Earnings

### Delivery Requests
- View new delivery requests assigned by TrustDelivery
- Accept or reject with 5-minute timeout
- Auto-rejection if ignored (reassigned to another carrier)

### Active Deliveries
- Track accepted, picked up, and in-transit deliveries
- Internal rider assignment (e.g., "Pierre" or "Motorbike Team A")

### Delivery Details
- Full delivery information (customer, pickup, dropoff, package)
- Delivery timeline (Assigned → Accepted → Picked Up → In Transit → Delivered)
- Status update buttons (Picked Up, In Transit, Delivered, Failed)
- Proof of delivery upload (recipient name, photo, signature, notes)

### Coverage Zones
- Define operational areas (e.g., Bastos, Melen, Odza, Emana)
- Used by assignment engine for carrier selection

### Capacity Management
- Set maximum active deliveries (default: 200)
- Carrier excluded from selection when capacity is reached

### Pricing Configuration
- Set base fee and price per km
- Example pricing calculator

### Performance Dashboard
- Success rate percentage
- Average delivery time
- Failed deliveries percentage
- Scoring explanation (higher score = more deliveries assigned)

### Earnings & Payments
- Revenue earned, pending payments, paid amount
- Deliveries completed count

## Tech Stack

- **Backend**: Rust (Actix-web 4 + SQLx + PostgreSQL)
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Database**: PostgreSQL (Supabase)
- **State Management**: TanStack Query + React Router v6

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login (carriers don't self-register)
- `GET /api/auth/profile` - Get profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Deliveries
- `GET /api/deliveries/requests` - New delivery requests (awaiting acceptance)
- `GET /api/deliveries/active` - Active (accepted/in-transit) deliveries
- `GET /api/deliveries/summary` - Dashboard summary
- `GET /api/deliveries/history` - Delivery history
- `GET /api/deliveries/search` - Search deliveries
- `GET /api/deliveries/:id` - Delivery detail
- `POST /api/deliveries/:id/accept` - Accept delivery
- `POST /api/deliveries/:id/reject` - Reject delivery
- `POST /api/deliveries/:id/status` - Update status
- `POST /api/deliveries/:id/proof` - Upload proof of delivery
- `POST /api/deliveries/:id/assign` - Internal rider assignment

### Settings
- `GET /api/settings/coverage` - Get coverage zones
- `PUT /api/settings/coverage` - Update coverage zones
- `GET /api/settings/pricing` - Get pricing
- `PUT /api/settings/pricing` - Update pricing
- `GET /api/settings/capacity` - Get capacity
- `PUT /api/settings/capacity` - Update capacity

### Notifications
- `GET /api/notifications` - List notifications
- `GET /api/notifications/unread` - Unread count
- `POST /api/notifications/read/:id` - Mark as read
- `POST /api/notifications/read-all` - Mark all as read

### Dashboard & Stats
- `GET /api/dashboard` - Dashboard stats
- `GET /api/stats` - Carrier performance stats

### Earnings
- `GET /api/earnings` - Full earnings breakdown
- `GET /api/earnings/pending` - Pending payments

## Status Colors

| Status | Color |
|--------|-------|
| New Request | Yellow |
| Accepted | Blue |
| Picked Up | Purple |
| In Transit | Orange |
| Delivered | Green |
| Failed | Red |

## Related Projects

- **TrustDelivery-Merchant**: Merchant portal for creating deliveries
- **TrustDelivery-Admin**: Administrator portal for managing the platform

## License

MIT