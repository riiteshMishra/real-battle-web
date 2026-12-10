import { FiSmartphone } from "react-icons/fi";
import { RiVerifiedBadgeFill } from "react-icons/ri";

/** Compact bento tile: verified settlement rails and a recent payout. */
export default function WalletCard() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-card/80 p-3.5 shadow-card sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
          <RiVerifiedBadgeFill aria-hidden="true" className="size-4" />
        </span>
        <span className="text-[8px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          Payouts
        </span>
      </div>

      <p className="mt-3 text-[11px] leading-tight font-semibold text-foreground sm:text-xs">
        Verified UPI &amp; Wallet
      </p>
      <p className="mt-1 text-[9px] leading-snug text-muted-foreground sm:text-[10px]">
        Battle Coins settle instantly
      </p>

      <div className="mt-auto border-t border-white/10 pt-2.5">
        <p className="truncate text-[9px] font-semibold text-foreground sm:text-[10px]">
          Rohit_FF won{" "}
          <span className="text-success tabular-nums">₹450</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[8px] text-muted-foreground sm:text-[9px]">
          <FiSmartphone aria-hidden="true" className="size-2.5" />
          2m ago · UPI
        </p>
      </div>
    </div>
  );
}
