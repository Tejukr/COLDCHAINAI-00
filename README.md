# AgriBook Connect - Cold Chain AI

A cold chain management platform powered by AI.

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

```
COLDCHAINAI-00/
├── public/                          # Static assets
│   └── robots.txt
├── src/                             # Source code
│   ├── assets/                      # Image and media assets
│   ├── components/                  # React components
│   │   ├── ui/                      # Reusable UI components
│   │   │   ├── accordion.tsx
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── alert.tsx
│   │   │   ├── aspect-ratio.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── breadcrumb.tsx
│   │   │   ├── button.tsx
│   │   │   ├── calendar.tsx
│   │   │   ├── card.tsx
│   │   │   ├── carousel.tsx
│   │   │   ├── chart.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── collapsible.tsx
│   │   │   ├── command.tsx
│   │   │   ├── context-menu.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── drawer.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── form.tsx
│   │   │   ├── hover-card.tsx
│   │   │   ├── input-otp.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── menubar.tsx
│   │   │   ├── navigation-menu.tsx
│   │   │   ├── pagination.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── radio-group.tsx
│   │   │   ├── resizable.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── select.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── sonner.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── toaster.tsx
│   │   │   ├── toggle-group.tsx
│   │   │   ├── toggle.tsx
│   │   │   ├── tooltip.tsx
│   │   │   └── use-toast.ts
│   │   ├── BookingDialog.tsx
│   │   ├── ChatWidget.tsx
│   │   ├── Navbar.tsx
│   │   └── NavLink.tsx
│   ├── hooks/                       # Custom React hooks
│   │   ├── useAuth.tsx
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── integrations/                # External service integrations
│   │   └── supabase/
│   │       ├── client.ts
│   │       └── types.ts
│   ├── lib/                         # Utility functions
│   │   └── utils.ts
│   ├── pages/                       # Page components
│   │   ├── Auth.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Explore.tsx
│   │   ├── Index.tsx
│   │   ├── NotFound.tsx
│   │   ├── VehicleAuth.tsx
│   │   ├── VehicleDashboard.tsx
│   │   ├── Vehicles.tsx
│   │   ├── WarehouseAuth.tsx
│   │   └── WarehouseDashboard.tsx
│   ├── test/                        # Test files
│   │   ├── example.test.ts
│   │   └── setup.ts
│   ├── App.tsx                      # Root component
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── supabase/                        # Supabase configuration
│   ├── config.toml
│   ├── functions/
│   │   └── agri-chat/
│   │       └── index.ts
│   └── migrations/
│       └── 20260221074101_2da3cdaa-524d-4ad5-8af4-0d2013f6703c.sql
├── components.json                  # Component configuration
├── eslint.config.js                 # ESLint configuration
├── index.html                       # HTML entry point
├── package.json                     # Project dependencies
├── postcss.config.js                # PostCSS configuration
├── README.md                        # Project documentation
├── tailwind.config.ts               # Tailwind CSS configuration
├── tsconfig.app.json               # TypeScript config for app
├── tsconfig.json                   # TypeScript configuration
├── tsconfig.node.json              # TypeScript config for Node
├── vite.config.ts                  # Vite configuration
└── vitest.config.ts                # Vitest configuration
```
