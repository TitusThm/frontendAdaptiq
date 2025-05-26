# Frontend Project

This is a modern React-based frontend application built with Vite.

## Getting Started

### Prerequisites
- Node.js (Latest LTS version recommended)
- npm (comes with Node.js)

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

### Development

To start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

To create a production build:
```bash
npm run build
```

To preview the production build:
```bash
npm run preview
```

## Project Structure

```
├── src/                    # Source files
│   ├── assets/            # Static assets (images, fonts, etc.)
│   ├── pages/             # Page components
│   ├── routes/            # Route definitions
│   ├── App.jsx            # Main application component
│   ├── main.jsx           # Application entry point
│   └── index.css          # Global styles
├── public/                # Public static files
├── index.html             # HTML template
├── vite.config.js         # Vite configuration
└── package.json           # Project dependencies and scripts
```

## Technology Stack

- **Framework**: React 19
- **Build Tool**: Vite 6
- **Routing**: React Router DOM 7
- **UI**:
    - TailwindCSS + **UI Component Library TO BE DECIDED**


## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
