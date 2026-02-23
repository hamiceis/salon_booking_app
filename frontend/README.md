# Salon Booking System - Frontend

This is the modern frontend interface for the Salon Booking System, built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Components**: [Shadcn/UI](https://ui.shadcn.com/) (Radix UI + Tailwind)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) & [TanStack Query](https://tanstack.com/query/latest)
- **Forms**: [React Hook Form](https://react-hook-form.com/) + Zod
- **Routing**: [TanStack Router](https://tanstack.com/router/latest)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

### Prerequisites

- Node.js (v20+)
- pnpm

### Installation

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

### Running Locally

To start the development server:

```bash
pnpm dev
```

The application will be available at `http://localhost:5173`.
All API requests to `/api` are proxied to the backend at `http://localhost:3000`.

### Building for Production

```bash
pnpm build
```

This will generate a `dist` folder with the compiled assets.

## 📂 Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable UI components (buttons, inputs, etc.)
│   ├── config/         # App configuration
│   ├── contexts/       # React contexts (e.g., Theme, Auth)
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility functions and libraries
│   ├── pages/          # Application pages (Home, Admin, Login, etc.)
│   ├── shared/         # Shared constants and types
│   ├── stores/         # Global state stores (Zustand)
│   ├── App.tsx         # Main App component
│   └── router.tsx      # Application routing
├── vite.config.ts      # Vite configuration (Proxy, Aliases)
└── index.html          # Entry point
```

## 🔑 Key Features

- **Booking Flow**: Complete flow for selecting services, scheduling, and payment.
- **Dynamic Booking Fee**: Configurable checkout fees per service instead of fixed global fees.
- **Admin Dashboard**: Secure area to view bookings, manage payments, and see reports. Includes advanced Server-side Pagination filtering and an aggressive Mobile UI optimization (grid collapsing, smart tab dropdowns, discrete scrollbars).
- **Authentication**: User registration and login flow.
- **Responsive Design**: Fully optimized for mobile and desktop.
- **Premium Landing Page**: A beautifully rich home page featuring an SVG logo, glassmorphism cards, micro-animations, and a comprehensive 4-column footer to instill trust.
- **Dark Mode**: Built-in support for light and dark themes.

## ⚙️ Configuration

The project uses `vite.config.ts` for configuration.

- **Proxy**: Requests to `/api` are forwarded to the backend.
- **Aliases**: `@/*` points to `./src/*` and `@shared/*` to `./src/shared/*`.
