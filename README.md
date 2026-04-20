# Stellar Testnet Wallet (Level 1)

A premium, Vanilla JS single-page application integrating the Freighter Browser Extension to seamlessly interact with the Stellar Testnet.

## Overview
This project fulfills the Stellar Level 1 requirements:
- **Wallet Setup**: Connects seamlessly with the Freighter extension.
- **Wallet Connection**: Connect and Disconnect handlers.
- **Balance Handling**: Fetches and displays native XLM balances.
- **Transaction Flow**: Forges, signs, and executes testnet transactions.
- **Aesthetic Standards**: Premium Glassmorphism dark-mode UI with smooth micro-interactions.

## Tech Stack
- HTML5 / CSS3 / Vanilla JavaScript
- [Vite](https://vitejs.dev/) - Bundler
- [@stellar/freighter-api](https://www.npmjs.com/package/@stellar/freighter-api) - Wallet Extension Integration
- [@stellar/stellar-sdk](https://www.npmjs.com/package/@stellar/stellar-sdk) - Asset & Transaction handling

## Setup Instructions
1. Clone the repository: `git clone https://github.com/Manishp2025/steller-level1.git`
2. Ensure Node.js is installed.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Ensure the **Freighter Extension** is installed in your browser and switched to the **Testnet** network.

## Screenshot
![Stellar Wallet App Mockup](screenshots/ui.png)
