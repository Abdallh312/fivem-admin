# Standalone FiveM Web Administration Panel

A completely custom, standalone Web Administration Panel for FiveM servers. This panel gives you 100% full control over your server, players, items, and data *without* needing to install any custom scripts or Lua bridges on your FiveM server. It utilizes RCON to dynamically control the server directly from the web interface.

## 🌟 Features

*   **Single-Link Architecture:** A unified Node.js/Express backend that serves the React frontend and handles API requests on a single port.
*   **Dynamic Server Connection:** Connect to *any* FiveM server instantly from the dashboard by entering its IP, Port, and optionally the RCON password.
*   **Premium UI/UX:** A stunning, responsive design built with Tailwind CSS v4, featuring a deep dark theme, animated gradient backgrounds, and frosted glass cards (glassmorphism).
*   **Advanced Player Management:** 
    *   View all live players, ping, and identifiers.
    *   Global Server Announcements.
    *   Kick, Ban, and Revive players.
*   **Economy & Item Control (QBCore & ESX):**
    *   Give items to players.
    *   Set Jobs & Gangs.
    *   Set Money (Cash, Bank, Crypto).
*   **Custom RCON Terminal:** Execute any raw command on your FiveM server directly from the dashboard.

## 🛠️ Tech Stack

*   **Frontend:** React, Vite, Tailwind CSS v4, Lucide React (Icons).
*   **Backend:** Node.js, Express, `rcon-client` (for secure server communication), Axios.

## 🚀 Setup & Installation

### 1. Configure the Backend

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Web Panel Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=adminpassword

# FiveM Server Setup (Optional fallback)
# You can also enter the RCON password directly in the web panel UI.
FIVEM_RCON_PASSWORD=your_rcon_password_here
```

### 2. Enable RCON on your FiveM Server

In your FiveM server's `server.cfg`, ensure RCON is enabled by setting a strong password:

```text
rcon_password "your_rcon_password_here"
```

### 3. Build & Run

From the root directory, navigate to the frontend to build it, then start the unified backend server.

```bash
# 1. Build the frontend
cd frontend
npm install
npm run build

# 2. Start the unified server
cd ../backend
npm install
npm start
```

### 4. Access the Dashboard

Open your web browser and go to:
**http://localhost:3000/**

Log in with your `ADMIN_USERNAME` and `ADMIN_PASSWORD`, then enter your FiveM server details to begin managing your server!

## 📜 License

This project is open-source and available under the ISC License.
