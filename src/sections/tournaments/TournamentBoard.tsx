"use client";

import { FiArrowRight } from "react-icons/fi";
import { EmptyState } from "@/src/components/ui/States";
import TournamentFilters from "@/src/sections/tournaments/TournamentFilters";
import TournamentGrid from "@/src/sections/tournaments/TournamentGrid";
import { useTournamentFilters } from "@/src/hooks/useTournamentFilters";
import type { Tournament } from "@/src/services/tournaments/types";

interface TournamentBoardProps {
  items: Tournament[];
  isDemo: boolean;
  initialVisible: number;
}

/**
 * Lean client island: filtering/pagination only. `items` arrive from the
 * server component, so the first paint (and crawlers) already see the
 * tournament cards — no loading skeleton, no client fetch.
 */
export default function TournamentBoard({
  items,
  isDemo,
  initialVisible,
}: TournamentBoardProps) {
  const { filter, selectFilter, visibleItems, total, hasMore, loadMore } =
    useTournamentFilters(items, initialVisible);

  return (
    <>
      <div className="mt-8">
        <TournamentFilters value={filter} onChange={selectFilter} />
      </div>

      {total === 0 && (
        <div className="mt-8">
          <EmptyState
            title="No matches in this filter right now."
            description="Try another format, or check back closer to the next schedule."
            action={
              filter !== "all" ? (
                <button
                  type="button"
                  onClick={() => selectFilter("all")}
                  className="cursor-pointer rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-elevated"
                >
                  Show all matches
                </button>
              ) : undefined
            }
          />
        </div>
      )}

      {visibleItems.length > 0 && (
        <>
          <TournamentGrid tournaments={visibleItems} isDemo={isDemo} />

          <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-dim">
              Showing {visibleItems.length} of {total} matches
            </p>

            {hasMore && (
              <button
                type="button"
                onClick={loadMore}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-elevated"
              >
                Load more matches
                <FiArrowRight aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
