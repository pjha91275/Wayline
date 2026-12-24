import { WaylineApp } from "@/components/WaylineApp";
import { getCrewByCode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ join?: string; crew?: string }>;
}) {
  const params = await searchParams;
  const joinCode = typeof params.join === "string" ? params.join.trim().toUpperCase() : "";
  const crewCode =
    joinCode || (typeof params.crew === "string" ? params.crew.trim().toUpperCase() : "");

  const initialPayload = await getCrewByCode(crewCode || undefined);

  return (
    <WaylineApp
      initialPayload={initialPayload}
      initialJoinCode={joinCode}
    />
  );
}
