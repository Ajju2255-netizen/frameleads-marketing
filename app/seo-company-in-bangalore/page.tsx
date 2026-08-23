import { MoneyPage } from "@/components/templates/MoneyPage";
import { moneyPageMetadata } from "@/lib/seo/page-metadata";

export const metadata = moneyPageMetadata("seo-company-in-bangalore");

export default function Page() {
	return <MoneyPage slug="seo-company-in-bangalore" />;
}
