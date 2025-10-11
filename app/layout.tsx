import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pathfinder - Algorithm Visualizer",
  description: "Interactive pathfinding visualizer with multiple algorithms (A*, Dijkstra, BFS, DFS, Greedy Best-First, Bidirectional), waypoint support, maze generators, and real-time algorithm comparison.",
  authors: [{ name: "Jakub Krasuski" }],
  keywords: ["pathfinding", "algorithm visualizer", "A*", "Dijkstra", "BFS", "DFS", "maze generator"],
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
