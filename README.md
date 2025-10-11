# Pathfinder Game - Interactive Algorithm Visualizer

An interactive, beautiful pathfinding algorithm visualizer built with Next.js 15, TypeScript, Framer Motion, and Tailwind CSS v4.

![Pathfinder Game](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=for-the-badge&logo=tailwind-css)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?style=for-the-badge&logo=framer)

## Features

### Pathfinding Algorithms
Visualize 6 different pathfinding algorithms with beautiful animations:

- **A\* Search** - Optimal pathfinding with heuristics (Manhattan, Euclidean, Chebyshev)
- **Dijkstra's Algorithm** - Guaranteed shortest path
- **Breadth-First Search (BFS)** - Level-by-level exploration
- **Depth-First Search (DFS)** - Deep exploration
- **Greedy Best-First Search** - Fast but not always optimal
- **Bidirectional Search** - Searches from both ends simultaneously

### Interactive Features

#### Drawing Tools
- **Start Point (S)** - Set the starting position
- **End Point (E)** - Set the destination
- **Waypoints (★)** - Add intermediate points to visit
- **Walls (▓)** - Create obstacles
- **Weighted Nodes (▲)** - Nodes with 5x traversal cost
- **Water Nodes (~)** - Nodes with 10x traversal cost
- **Eraser (✕)** - Remove nodes

#### Visualization
- Real-time animated pathfinding with Framer Motion
- Color-coded node states (visited, path, obstacles)
- Adjustable animation speed (0-100ms delay)
- Step-by-step visualization
- Beautiful gradient effects and shadows

#### Maze Generators
- **Recursive Division** - Creates organic-looking mazes
- **Random Maze** - Randomly placed obstacles
- **Spiral Pattern** - Mathematical spiral design

### User Interface

#### Control Panel
- Algorithm selector with descriptions
- Heuristic function selector (for A* and Greedy)
- Diagonal movement toggle
- Animation speed slider
- Quick action buttons (Start, Clear Path, Clear All)
- Maze generation buttons

#### Sidebar Information
- **Algorithm Info Card**
  - Detailed algorithm description
  - Time and space complexity
  - Pros and cons
  - Properties (optimal, uses heuristic, etc.)

- **Statistics Panel**
  - Nodes explored count
  - Path length
  - Execution time
  - Efficiency percentage
  - Success/failure status

#### Theme Support
- Dark mode (default)
- Light mode
- Smooth theme transitions

### Keyboard Shortcuts
- `1-7` - Select drawing tools
- `S` - Select Start Point tool
- `E` - Select End Point tool
- `W` - Select Wall tool
- `C` - Clear path (keep obstacles)
- `R` - Reset grid (clear everything)
- `X` - Select Eraser tool

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5.9 (Strict Mode)
- **Styling**: Tailwind CSS v4 with custom design system
- **Animations**: Framer Motion 12
- **State Management**: Zustand 5
- **UI Components**: Custom components inspired by shadcn/ui
- **Icons**: Lucide React

## Project Structure

```
pathfinder/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main application page
│   └── globals.css         # Global styles and theme
├── components/
│   ├── Grid/
│   │   ├── Grid.tsx        # Main grid component
│   │   └── GridNode.tsx    # Individual node component
│   ├── ControlPanel/
│   │   └── ControlPanel.tsx # Control panel with all settings
│   ├── Sidebar/
│   │   ├── AlgorithmInfo.tsx # Algorithm information card
│   │   └── Statistics.tsx    # Statistics panel
│   └── ui/                   # Reusable UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── select.tsx
│       └── slider.tsx
├── lib/
│   ├── algorithms/          # Pathfinding algorithm implementations
│   │   ├── astar.ts
│   │   ├── dijkstra.ts
│   │   ├── bfs.ts
│   │   ├── dfs.ts
│   │   ├── greedy.ts
│   │   ├── bidirectional.ts
│   │   ├── types.ts        # Algorithm types and priority queue
│   │   └── index.ts        # Algorithm runner
│   ├── grid/
│   │   └── gridUtils.ts    # Grid manipulation utilities
│   ├── maze/
│   │   ├── recursiveDivision.ts
│   │   ├── randomMaze.ts
│   │   └── index.ts
│   ├── store/
│   │   └── useGameStore.ts # Zustand global state
│   └── utils/
│       ├── cn.ts           # Classname utility
│       ├── constants.ts    # App constants and algorithm metadata
│       ├── heuristics.ts   # Heuristic functions
│       └── useKeyboardShortcuts.ts # Keyboard shortcuts hook
└── types/
    └── index.ts            # TypeScript type definitions
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pathfinder
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Usage Guide

### Basic Workflow
1. **Set Points**: Click the "Start" tool and click on the grid to place start point (green). Then select "End" tool and place end point (red).
2. **Draw Obstacles**: Select "Wall" tool and drag on the grid to create obstacles.
3. **Choose Algorithm**: Select an algorithm from the dropdown (e.g., A*).
4. **Adjust Settings**:
   - Choose heuristic (for A* and Greedy)
   - Enable/disable diagonal movement
   - Adjust animation speed
5. **Run**: Click the "Start" button and watch the visualization!

### Advanced Features
- **Waypoints**: Add intermediate points that the path must visit
- **Weighted Nodes**: Create areas with higher traversal cost
- **Maze Generation**: Generate random mazes instantly
- **Compare Algorithms**: Run different algorithms on the same map to see differences

## Algorithm Complexity

| Algorithm | Time Complexity | Space Complexity | Optimal? | Uses Heuristic? |
|-----------|----------------|------------------|----------|-----------------|
| A* | O(b^d) | O(b^d) | ✓ | ✓ |
| Dijkstra | O((V+E)log V) | O(V) | ✓ | ✗ |
| BFS | O(V+E) | O(V) | ✓ | ✗ |
| DFS | O(V+E) | O(V) | ✗ | ✗ |
| Greedy | O(b^m) | O(b^m) | ✗ | ✓ |
| Bidirectional | O(b^(d/2)) | O(b^(d/2)) | ✓ | ✗ |

*b = branching factor, d = depth, V = vertices, E = edges, m = maximum depth*

## Design Principles

This project follows clean code principles:

- **DRY (Don't Repeat Yourself)**: Reusable components and utilities
- **SOLID**: Clear separation of concerns (algorithms, UI, state)
- **Type Safety**: Strict TypeScript with comprehensive types
- **Performance**: Memoized components, efficient re-renders
- **Accessibility**: Keyboard navigation, ARIA labels
- **Responsive**: Mobile-first design with breakpoints

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for learning or personal use.

## Acknowledgments

- Algorithm implementations inspired by classic computer science textbooks
- UI design inspired by modern design systems
- Visualization techniques from various pathfinding visualizers

---

**Built with ❤️ by Claude Code**

Enjoy exploring pathfinding algorithms! 🎮🔍
