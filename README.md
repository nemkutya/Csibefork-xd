# Mindent vagy semmit!

Interactive quiz board application built with Electron, React, and Vite.

## Prerequisites

Before running or building the project, ensure you have the following installed on your system:

- **[Bun](https://bun.sh/)** (recommended package manager & runtime) or **Node.js** (v18+)
- **npm** (comes with Node.js) or **Bun**

## Getting Started

All application source code and configuration files are located inside the `electron-app` directory.

### 1. Install Dependencies

Navigate to the `electron-app` directory and install the dependencies:

```bash
cd electron-app
bun install
```

*(If using npm, run `npm install`)*

### 2. Running in Development Mode

To start the Vite dev server and launch the Electron desktop app concurrently:

```bash
cd electron-app
bun run dev
```

Or if you prefer running Vite and Electron separately in two terminal sessions:

Terminal 1 (Vite Dev Server):
```bash
cd electron-app
bun run vite:dev
```

Terminal 2 (Electron Application):
```bash
cd electron-app
bun run electron:only
```

### 3. Building for Production

To compile the React frontend with Vite and package the desktop application using Electron Builder:

```bash
cd electron-app
bun run build
```

The output executables and installers will be generated in `electron-app/release/`.

## Available Scripts

Inside the `electron-app` folder, you can run:

- `bun run dev` – Starts the Vite development server if needed, waits until it is reachable, and launches Electron. Closing Electron stops the Vite server it started.
- `bun run start` – Alias for `bun run dev`.
- `bun run build` – Builds the Vite production bundle and packages the app via Electron Builder.
- `bun run vite:dev` – Starts only the Vite development server.
- `bun run electron:dev` – Convenience command with the same behavior as `bun run dev`.
- `bun run electron:only` – Launches only Electron. Use this when Vite is already running in another terminal.

## Project Structure

```
.
├── electron-app/
│   ├── electron/        # Electron main process & preload scripts
│   │   ├── main.js
│   │   └── preload.js
│   ├── src/             # React frontend source code & components
│   │   ├── components/  # React UI components
│   │   ├── data/        # Quiz questions and game data
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```
