"use client";

import { motion } from "framer-motion";
import type { Tournament } from "@/src/services/tournaments/types";
import TournamentCard from "@/src/sections/tournaments/TournamentCard";
import {
  cardHover,
  fadeUp,
  staggerContainer,
  viewportOnce,
} from "@/src/lib/motion";

interface TournamentGridProps {
  tournaments: Tournament[];
  isDemo?: boolean;
}

export default function TournamentGrid({
  tournaments,
  isDemo,
}: TournamentGridProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {tournaments.map((tournament) => (
        <motion.div
          key={tournament.id}
          variants={fadeUp}
          whileHover={cardHover}
          className="h-full"
        >
          <TournamentCard tournament={tournament} isDemo={isDemo} />
        </motion.div>
      ))}
    </motion.div>
  );
}
