# TVAG AI Campaign Frontend

This is the admin dashboard frontend for the TVAG AI Campaign platform. It enables agencies, agency users, and client users to manage agencies, clients, ICPs, campaigns, leads, campaign leads, and activity logs. The dashboard is built with React, TypeScript, Tailwind CSS, and features a modern, responsive UI.

## User Roles & Features

### 1. Admin (Agency Owner)
- **Dashboard**: View agency-wide metrics and insights
- **Settings**: Manage agency settings
- **Agencies**: List, view details, create, and edit agencies
- **Users**: List users, invite new users, and edit user roles
- **Clients**: List, view details, create, and edit clients
- **ICPs**: List, view details, create, and edit Ideal Customer Profiles (per client)
- **Campaigns**: List, view details, create, and edit campaigns (with agency/client filters)
- **Leads**: List, view details, import via CSV, and deduplicate leads
- **Campaign Leads**: Assign, bulk assign, and update status of leads for campaigns
- **Activity Logs**: List activity logs (filter by user/client), create manual logs

### 2. Agency User
- **Dashboard**: View agency-specific metrics
- **Clients**: List, view details, create, and edit clients (within agency)
- **ICPs**: List, view details, create, and edit ICPs (within agency’s clients)
- **Campaigns**: List, view details, create, and edit campaigns
- **Leads**: List, view details, import via CSV
- **Campaign Leads**: Assign and update status of campaign leads
- **Activity Logs**: List activity logs (agency scope)

### 3. Client User
- **Dashboard**: View client-specific metrics
- **Campaigns**: List and view details of campaigns (own client)
- **Leads**: List and view details of leads (own client)
- **Campaign Leads**: List and view status of campaign leads (own client)
- **ICPs**: List and view details of ICPs (own client)
- **Activity Logs**: List activity logs (own client)

## General Features

- **Authentication**: Login, route protection, and user session persistence
- **Responsive Design**: Works on desktop and mobile, with dark mode support
- **Notifications**: Toast notifications for actions and errors

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd tvag-ai-campaign-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

### Environment Variables
Create a `.env` file in the project root with the following:

```
VITE_API_BASE_URL=
VITE_MAKE_WEBHOOK_URL=
```
- Set the API base URL and Make.com webhook URL as needed.

### Running the App
```bash
npm run dev
# or
yarn dev
```
The app will be available at `http://localhost:5173` (or as specified by Vite).

## Project Structure
- `src/features/` — Main feature pages (agencies, clients, campaigns, leads, etc.)
- `src/api/` — API integration modules
- `src/components/` — Reusable UI components
- `src/types/` — TypeScript types

## Tech Stack
- React + TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router

## Contributing
Pull requests and issues are welcome! Please open an issue to discuss major changes first.

## License
[MIT](LICENSE)