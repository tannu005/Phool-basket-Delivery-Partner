# Phool Basket Delivery Partner App 🚲

![App Status](https://img.shields.io/badge/Status-Beta-orange.svg)
![React Native](https://img.shields.io/badge/React_Native-Expo-blue.svg)
![Web Support](https://img.shields.io/badge/Platform-Web_|_iOS_|_Android-success.svg)

A premium, cross-platform Delivery Partner application built with **React Native (Expo)**. Designed specifically for the Phool Basket ecosystem, this app manages the end-to-end delivery lifecycle including real-time order tracking, COD (Cash on Delivery) settlements, and driver performance metrics.

## 🌟 Key Features

*   **Interactive Delivery Pipeline**: Seamlessly transition orders from `Pending` -> `Accepted` -> `Picked Up` -> `Delivered`.
*   **Centralized Global State Engine**: Powered by a robust React Context (`AuthContext`) to ensure state synchronicity across all screens without prop-drilling or circular dependency crashes.
*   **Web-Optimized UI**: Fully responsive with adaptive maximum widths for desktop browsers, ensuring a sleek layout whether viewed on an iPhone or a Laptop.
*   **Custom In-App Modals**: Bypasses the limitations of native browser alerts with custom-designed, non-blocking React Native Modals for critical actions (Failing Deliveries, Auto-Accepting Orders).
*   **Admin Simulation Mode**: Built-in Admin Dashboard for testing to manually assign orders and fire mock push notifications directly to the global inbox.
*   **Dynamic Data Simulation**: Generates random estimated ETAs and Delivery Distances for a live, organic feel.

## 🚀 Quick Start & Setup Instructions

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your system.

### 1. Clone the Repository
```bash
git clone https://github.com/tannu005/Phool-basket-Delivery-Partner.git
cd Phool-basket-Delivery-Partner
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
# or
npx expo start --web -c
```

This will spin up the Metro Bundler and open the app in your default web browser.

## 🏗️ Architecture & Technical Highlights

*   **Framework**: Expo (React Native) targeting Web, iOS, and Android.
*   **Navigation**: `@react-navigation/native-stack` & `@react-navigation/bottom-tabs`.
*   **Styling**: Custom Theme Engine (`src/theme.js`) utilizing predefined tokens for colors, spacing, radius, and shadows (with CSS fallbacks for Web compatibility).
*   **Data Management**: Prototype uses isolated mock data securely mounted onto a global `AuthContext` wrapper, simulating a live database schema with instant reactivity.

## 👨‍💻 Developer Notes

*   **Web Alerts**: Avoid using `Alert.alert` with custom buttons. On the Web, this translates to a synchronous `window.confirm` which blocks the navigation thread. Use the custom `<Modal>` pattern established in `DeliveryWorkflowScreen.js` and `SettingsScreen.js`.
*   **State Updates**: Always use the global `updateUser()` function provided by `AuthContext` to modify order statuses or push notifications so the UI updates instantly across all Tabs.

---
*Built with ❤️ for Phool Basket.*
