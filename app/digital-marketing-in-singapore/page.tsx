import { LocationHubPage } from "@/components/templates/LocationHubPage";
import { locationHubMetadata } from "@/lib/seo/page-metadata";

export const metadata = locationHubMetadata("singapore");

export default function Page() {
	return <LocationHubPage slug="singapore" />;
}
