import { FiArrowRight } from "react-icons/fi";
import ButtonLink from "@/src/components/ui/ButtonLink";
import DownloadButton from "@/src/components/ui/DownloadButton";

export default function HeroActions() {
  return (
    <div className="mt-11 flex flex-col gap-4 sm:flex-row sm:items-stretch">
      <div className="w-full sm:w-auto">
        <ButtonLink
          href="/tournaments"
          className="w-full justify-center px-8 sm:min-w-56"
          icon={
            <FiArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          }
        >
          Explore Tournaments
        </ButtonLink>
      </div>

      <div className="w-full sm:w-auto [&>div>a]:px-8 sm:[&>div>a]:min-w-56">
        <DownloadButton
          variant="secondary"
          label="Download Android App"
          className="w-full sm:w-auto"
        />
      </div>
    </div>
  );
}
