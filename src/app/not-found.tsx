import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <PageHeader index="404 / Lost" title="Signal lost" intro="That route does not exist on ALGORIX'27.">
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Return home</ButtonLink>
        <ButtonLink href="/schedule" variant="ghost">See schedule</ButtonLink>
      </div>
    </PageHeader>
  );
}
