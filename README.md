# BitShares Pools TVL Tracker

A real-time dashboard for tracking BitShares liquidity pools and their Total Value Locked (TVL). This application provides comprehensive monitoring of pool statistics, asset pairs, and market values across the BitShares network.

## Features

- **Main Pools Dashboard**: View BTS-paired liquidity pools with real-time USD value calculations and APY estimations.
- **Other Pools Dashboard**: Track featured non-BTS liquidity pools and WRAM markets across the network.
- **BitShares Info Dashboard**: Access live market data for BTS, including price, 24h volume, and historical performance via the CoinPaprika API.
- **Account Connectivity**: Seamlessly connect your BitShares account to view balances and interact with liquidity pools.
- **TVL Monitoring**: Real-time calculation and display of Total Value Locked for each pool and the entire ecosystem.
- **Responsive Design**: Modern, fully responsive interface optimized for both desktop and mobile devices.

## Technical Stack

Built with modern web technologies:
- **Frontend**: React 18 with TypeScript.
- **Styling**: Tailwind CSS and shadcn/ui.
- **State Management**: TanStack Query (React Query).
- **Blockchain Connectivity**: `bitsharesjs-ws` for real-time WebSocket connection to the BitShares network.
- **External Data**: Integration with CoinPaprika API for live market statistics.

## Getting Started

To run this project locally:

```sh
# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

- `/src/components`: React components including pool tables and rows
- `/src/pages`: Main page routes including the dashboard and other pools view
- `/src/lib`: Utility functions and BitShares API integration
- `/src/types`: TypeScript type definitions

## License

This project is released under the [MIT License](LICENSE).
