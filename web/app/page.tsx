import { Site } from "@/components/site";
import { readPartner } from "@/lib/partner";

/** Prices and places left are read from the partner's site again after six hours. */
export const revalidate = 21600;

export default async function Page() {
  return <Site live={await readPartner()} />;
}
