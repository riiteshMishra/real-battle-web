import { FiArrowRight } from "react-icons/fi";
import { getTournaments } from "@/src/services/tournaments";
import ButtonLink from "@/src/components/ui/ButtonLink";
import ParticleBackground from "@/src/components/effects/ParticleBackground";
import Container from "@/src/components/ui/Container";
import SectionHeading from "@/src/components/ui/SectionHeading";
import TournamentBoard from "@/src/sections/tournaments/TournamentBoard";
import TournamentDemoNotice from "@/src/sections/tournaments/TournamentDemoNotice";

interface TournamentSectionProps {
  variant?: "home" | "page";
}

/**
 * Server component: tournaments are fetched here (real API with labelled
 * demo fallback — see services/tournaments) and rendered into the initial
 * HTML. Only filtering/pagination lives in the client `TournamentBoard`
 * island, so crawlers never see a loading skeleton.
 */
export default async function TournamentSection({
  variant = "home",
}: TournamentSectionProps) {
  const initialVisible = variant === "home" ? 6 : 9;
  const data = await getTournaments();

  return (
    <section
      id="tournaments"
      aria-labelledby="tournaments-title"
      className="section-space relative isolate overflow-hidden border-y border-border-subtle bg-surface"
    >
      <ParticleBackground preset="ambient" intensity={0.5} />
      <div className="pointer-events-none absolute inset-0 -z-20">
        <div className="glow-brand absolute top-0 left-1/3 size-128 opacity-50" />
      </div>

      <Container className="relative">
        {variant === "home" ? (
          <SectionHeading
            eyebrow="The Arena"
            title={
              <span id="tournaments-title">
                Apni Squad Ready Karo.
                <br />
                <span className="text-emphasis">Battle Mein Entry Lo.</span>
              </span>
            }
            description="Solo pushes, squad classics, Clash Squad 4v4 and free-entry scrims. Filter the board, check the rules, and lock your slot in the app."
            action={
              <ButtonLink
                href="/tournaments"
                variant="secondary"
                size="md"
                icon={
                  <FiArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                }
              >
                View all tournaments
              </ButtonLink>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            <h2
              id="tournaments-title"
              className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              Match board
            </h2>
            <p className="text-sm text-muted-foreground">
              Filter by format or entry fee. Registration aur room details app
              ke andar handle hote hain.
            </p>
          </div>
        )}

        {data.isDemo && data.note && <TournamentDemoNotice note={data.note} />}

        <TournamentBoard
          items={data.items}
          isDemo={data.isDemo}
          initialVisible={initialVisible}
        />
      </Container>
    </section>
  );
}
