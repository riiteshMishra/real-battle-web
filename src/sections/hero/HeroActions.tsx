"use client";

import { FiArrowRight } from "react-icons/fi";
import { motion } from "framer-motion";
import ButtonLink from "@/src/components/ui/ButtonLink";
import DownloadButton from "@/src/components/ui/DownloadButton";
import { buttonHover, buttonTap, fadeUp, staggerContainer } from "@/src/lib/motion";

export default function HeroActions() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="mt-11 flex flex-col gap-4 sm:flex-row sm:items-stretch"
    >
      <motion.div
        variants={fadeUp}
        whileHover={buttonHover}
        whileTap={buttonTap}
        className="w-full sm:w-auto"
      >
        <ButtonLink
          href="/tournaments"
          className="w-full justify-center px-8 sm:min-w-[14rem]"
          icon={
            <FiArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          }
        >
          Explore Tournaments
        </ButtonLink>
      </motion.div>

      <motion.div
        variants={fadeUp}
        whileHover={buttonHover}
        whileTap={buttonTap}
        className="w-full sm:w-auto sm:[&>div>a]:min-w-[14rem] [&>div>a]:px-8"
      >
        <DownloadButton
          variant="secondary"
          label="Download Android App"
          className="w-full sm:w-auto"
        />
      </motion.div>
    </motion.div>
  );
}
