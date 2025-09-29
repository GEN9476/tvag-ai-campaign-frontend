# AI Sales Call Evaluator Frontend

This is the admin dashboard frontend for the AI Sales Call Evaluator platform. It allows admins to manage, review, and analyze sales calls, closers, business rules, and more. The dashboard is built with React, TypeScript, Tailwind CSS, and uses a modern, responsive UI.

## Features

- **Dashboard**: View key metrics, team insights, and trends
- **Calls Management**:
  - List, filter, and sort calls by any column
  - Mark calls as read/unread
  - View call details and analysis
  - Add new calls manually (triggers Make.com workflow)
  - Delete calls with confirmation and notifications
  - Status badges for new, pending, and read calls
- **Unread Calls**: Real-time unread count and badges
- **Business Rules**: List, add, edit, delete, and search business rules
- **Closers & Leaderboard**: Manage closers and view leaderboard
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
   cd ai-sales-call-evaluator-frontend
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
- Replace the webhook URL with your Make.com scenario webhook if different.
- Add any other environment variables as needed for your backend API endpoints.

### Running the App
```bash
npm run dev
# or
yarn dev
```
The app will be available at `http://localhost:5173` (or as specified by Vite).

## Usage Notes
- **Add New Call**: Use the "Add New Call" button to manually submit a call. This triggers the Make.com workflow and auto-refreshes the call list.
- **Status Badges**:
  - **NEW**: Analyzed but unread calls
  - **PENDING**: Calls not yet analyzed
  - No badge: Analyzed and read
- **Delete Call**: Use the trash icon in the Actions column. Confirm in the modal to delete.
- **Notifications**: Success and error toasts appear in the top-right corner.

## Project Structure
- `src/features/` — Main feature pages (calls, dashboard, closers, business rules, etc.)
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