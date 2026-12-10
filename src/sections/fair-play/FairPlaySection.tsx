import {
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiLock,
  FiSmartphone,
  FiUserCheck,
} from "react-icons/fi";
import Container from "@/src/components/ui/Container";
import Reveal from "@/src/components/ui/Reveal";
import SectionHeading from "@/src/components/ui/SectionHeading";
import Image from "next/image";

const checks = [
  {
    icon: FiFileText,
    title: "Rules before registration",
    description:
      "Tournament join karne se pehle format, scoring, entry fee aur match schedule tournament par publish kiye jaate hain.",
  },
  {
    icon: FiCheckCircle,
    title: "Result verification",
    description:
      "Players se screenshots, recordings, match results ya UID proof maanga ja sakta hai. Rewards se pehle results check kiye jaate hain.",
  },
  {
    icon: FiClock,
    title: "Dispute window",
    description:
      "Match issues designated support channel ke through tournament ke liye set time window ke andar raise kiye jaate hain.",
  },
  {
    icon: FiUserCheck,
    title: "Administrative review",
    description:
      "Admins available evidence review karte hain aur scores adjust, results reverse, entries disqualify ya penalties apply kar sakte hain.",
  },
  {
    icon: FiSmartphone,
    title: "Device & eligibility rules",
    description:
      "Kuch events mein device, game-version, region, identity ya age requirements ho sakte hain. Ye per tournament list kiye jaate hain.",
  },
  {
    icon: FiLock,
    title: "Account integrity",
    description:
      "Account sharing, impersonation, collusion aur match manipulation se suspension ya reward cancellation ho sakta hai.",
  },
] as const;

export default function FairPlaySection() {
  return (
    <section
      id="fair-play"
      aria-labelledby="fair-play-title"
      className="section-space relative overflow-hidden"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <div className="mx-auto w-full max-w-xs sm:max-w-sm">
              <Image
                src="/thumbnails/hayato.avif"
                alt="Hayato character artwork on Real Battle"
                width={720}
                height={1080}
                sizes="(max-width: 639px) 320px, 384px"
                draggable={false}
                className="pointer-events-none h-auto w-full rounded-2xl object-contain select-none [-webkit-touch-callout:none]"
              />
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Fair play & security"
              title={
                <span id="fair-play-title">
                  Skill Decides.
                  <br />
                  <span className="text-emphasis">Not Shortcuts.</span>
                </span>
              }
              description="Competitive gaming tabhi kaam karta hai jab rules ka meaning ho. Yahan Real Battle match integrity ko kaise approach karta hai — bina exaggerated security claims ke."
            />

            <Reveal className="mt-10 grid gap-5 sm:grid-cols-2">
              {checks.map((check) => {
                const Icon = check.icon;

                return (
                  <div key={check.title} className="group flex h-full gap-3.5">
                    <span className="border-border bg-card group-hover:border-brand/40 group-hover:bg-brand-soft mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors">
                      <Icon aria-hidden="true" className="text-brand size-4" />
                    </span>

                    <div>
                      <h3 className="text-foreground text-[13px] font-semibold">
                        {check.title}
                      </h3>
                      <p className="text-muted-foreground mt-1.5 text-[12px] leading-5">
                        {check.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </Reveal>

            <Reveal delay={120}>
              <p className="border-border-subtle bg-card text-dim mt-8 rounded-xl border px-4 py-3 text-[11px] leading-5">
                Real Battle hardware-level anti-cheat, HWID locking ya 100%
                cheat prevention ka claim nahi karta. Enforcement published
                rules aur har match ke available evidence par based hota hai.
              </p>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
