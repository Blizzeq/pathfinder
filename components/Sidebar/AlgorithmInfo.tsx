"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useGameStore } from "@/lib/store/useGameStore";
import { ALGORITHM_INFO } from "@/lib/utils/constants";
import { CheckCircle2, XCircle, TrendingUp, TrendingDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const AlgorithmInfo: React.FC = () => {
  const { selectedAlgorithm } = useGameStore();
  const info = ALGORITHM_INFO[selectedAlgorithm];

  if (!info) return null;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">{info.name}</CardTitle>
        <CardDescription>{info.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedAlgorithm}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
        {/* Complexity */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Complexity</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Time:</span>
              <code className="px-2 py-1 bg-muted rounded text-xs">{info.timeComplexity}</code>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Space:</span>
              <code className="px-2 py-1 bg-muted rounded text-xs">{info.spaceComplexity}</code>
            </div>
          </div>
        </div>

        {/* Properties */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Properties</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              {info.guaranteesShortestPath ? (
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              <span className="text-muted-foreground">
                {info.guaranteesShortestPath ? "Guarantees" : "Does not guarantee"} shortest path
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              {info.usesHeuristic ? (
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
              ) : (
                <XCircle className="w-4 h-4 text-muted-foreground" />
              )}
              <span className="text-muted-foreground">
                {info.usesHeuristic ? "Uses" : "Does not use"} heuristic
              </span>
            </div>
          </div>
        </div>

        {/* Pros */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            Advantages
          </h4>
          <ul className="space-y-1 text-sm">
            {info.pros.map((pro, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">+</span>
                <span className="text-muted-foreground">{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cons */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-red-600" />
            Disadvantages
          </h4>
          <ul className="space-y-1 text-sm">
            {info.cons.map((con, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-red-600 mt-0.5">-</span>
                <span className="text-muted-foreground">{con}</span>
              </li>
            ))}
          </ul>
        </div>
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
