# 🎮 Pathfinder - Interactive Algorithm Visualizer

Interactive pathfinding visualizer with multiple algorithms, waypoint support, maze generators, and live run metrics. Built with Next.js, TypeScript, and Canvas API.

![Dark Mode](screenshots/dark-mode.png)


![Light Mode](screenshots/light-mode.png)

## ✨ Features

### Pathfinding Algorithms
- **A\*** - Optimal pathfinding with heuristic search
- **Dijkstra** - Guaranteed shortest path algorithm
- **BFS (Breadth-First Search)** - Unweighted shortest path
- **DFS (Depth-First Search)** - Explores deeply before backtracking
- **Greedy Best-First** - Fast heuristic-based search
- **Bidirectional Search** - Searches from both start and end simultaneously

### Interactive Features
- 🎯 **Multiple Waypoints** - Create paths through multiple checkpoints
- 🧱 **Wall Drawing** - Click and drag to create obstacles
- ⚖️ **Weighted Nodes** - Add costs to specific cells (5x cost)
- 🎨 **Dark/Light Mode** - Fully themed UI with smooth transitions
- 🎬 **Animation Speed Control** - Adjust visualization speed in real-time
- 📊 **Run Statistics** - Track nodes explored, path length, execution time, and efficiency for each visualization run


## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Blizzeq/pathfinder.git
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

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎮 How to Use

1. **Select a Tool** - Choose from Start, End, Waypoint, Wall, Weight, or Eraser
2. **Draw on Canvas** - Click or drag to place elements
3. **Choose Algorithm** - Select your preferred pathfinding algorithm
4. **Adjust Settings** - Configure speed, grid size, and diagonal movement
5. **Click Start** - Watch the algorithm visualize in real-time!

### Keyboard Shortcuts
- `S` - Start tool
- `E` - End tool
- `P` - Waypoint tool
- `W` - Wall tool
- `T` - Weight tool
- `X` - Eraser tool