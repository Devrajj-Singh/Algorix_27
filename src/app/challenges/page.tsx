import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChallengeBoard } from "@/components/sections/ChallengeBoard";

export const metadata = pageMeta("/challenges", "Challenges", "ALGORIX'27 problem statements and their release status.");

export default function Challenges() {
  return (
    <>
      <PageHeader
        index="02 / Portal"
        title="Challenges"
        intro="Problem statements open Round 01. Unreleased prompts stay locked until published by the organisers."
      />
      <div className="shell section-tight max-w-4xl">
        <ChallengeBoard heading="h2" />
      </div>
    </>
  );
}
