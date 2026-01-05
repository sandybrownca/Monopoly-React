# Monopoly Game with Chance & Community Chest

A fully-featured Monopoly board game implementation built with React, TypeScript, and Vite. This digital version includes all classic Monopoly gameplay mechanics plus Chance and Community Chest cards.

## 🎮 Features

### Core Gameplay
- **2-6 Players**: Support for 2 to 6 players with customizable player names
- **Complete Monopoly Board**: All 40 spaces including properties, railroads, utilities, taxes, and special spaces
- **Property Management**: Buy, sell, mortgage, and build houses/hotels on properties
- **Rent Collection**: Automatic rent calculation based on property ownership and improvements
- **Bankruptcy**: Players can go bankrupt when they run out of money
- **Turn-based Gameplay**: Sequential player turns with dice rolling

### Special Features
- **Chance Cards**: 16 different Chance cards with various effects
- **Community Chest Cards**: 16 different Community Chest cards
- **Jail System**: Players can go to jail and use various methods to get out
- **Get Out of Jail Free Cards**: Special cards that can be used or traded
- **Doubles Rolling**: Roll doubles to get extra turns (but go to jail after 3 consecutive doubles)
- **Monopoly Detection**: Automatic rent doubling when a player owns all properties in a color group

### User Interface
- **Responsive Design**: Works on desktop and mobile devices
- **Visual Board**: Interactive Monopoly board showing all players' positions
- **Property Management Panel**: Detailed view of owned properties with management options
- **Game Log**: Real-time log of all game events
- **Player Status**: Current player information and money tracking
- **Modal Dialogs**: Clean UI for property purchases, card draws, and rent payments

### Technical Features
- **State Persistence**: Game state automatically saved to localStorage
- **TypeScript**: Fully typed codebase for better development experience
- **React Hooks**: Modern React patterns with useReducer for state management
- **Tailwind CSS**: Beautiful, responsive styling
- **ESLint**: Code quality enforcement

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd monopoly-react
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🎯 How to Play

### Game Setup
1. Enter player names (2-6 players)
2. Click "Start Game" to begin

### Basic Rules
1. **Rolling Dice**: Click "Roll Dice" to move around the board
2. **Buying Properties**: When you land on an unowned property, you can choose to buy it
3. **Paying Rent**: When you land on a property owned by another player, pay the appropriate rent
4. **Building Houses**: Once you own all properties in a color group, you can build houses and hotels
5. **Mortgaging**: You can mortgage properties to get cash, but you'll pay interest to unmortgage them
6. **Bankruptcy**: If you run out of money and can't pay debts, you're out of the game

### Special Spaces
- **Go**: Collect $200 when you pass Go
- **Jail**: Players can be sent to jail for various reasons
- **Free Parking**: Just visiting - no special action
- **Go to Jail**: Automatically sends you to jail
- **Chance/Community Chest**: Draw cards with various effects
- **Tax Spaces**: Pay income tax or luxury tax

### Winning the Game
The last player with money remaining wins the game!

## 🏗️ Project Structure

```
src/
├── components/           # React components
│   ├── MonopolyBoard.tsx    # Main game board component
│   ├── PropertyManagementPanel.tsx  # Property management interface
│   ├── CardModal.tsx        # Card drawing modal
│   └── PropertyPurchaseModal.tsx    # Property purchase interface
├── data/                  # Game data and constants
│   ├── properties.ts       # All board properties
│   ├── players.ts          # Player color definitions
│   └── cards.ts           # Chance and Community Chest cards
├── state/                 # State management
│   ├── gameReducer.ts      # Main game state reducer
│   ├── initialState.ts     # Initial game state creation
│   └── cardActions.ts      # Card action handlers
├── types.ts              # TypeScript type definitions
├── utils/                 # Utility functions
│   └── helpers.ts         # Game logic helpers
└── main.tsx              # Application entry point
```

## 🛠️ Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework
- **ESLint** - Code linting
- **Lucide React** - Icons

## 🎨 Customization

### Adding New Properties
Edit `src/data/properties.ts` to add new properties to the board.

### Modifying Card Effects
Update `src/data/cards.ts` to change Chance and Community Chest card effects.

### Styling Changes
Modify the Tailwind CSS classes in the components or update `src/index.css` for global styles.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Classic Monopoly game rules and mechanics
- React and TypeScript communities
- Vite for the excellent development experience

---

**Enjoy playing Monopoly!** 🎲🏠
