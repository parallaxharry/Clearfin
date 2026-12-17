import Link from "next/link";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import s from "./tools.module.css";

const title = "Free Credit Card Calculators and Tools Canada | ClearFin";
const description = "Check whether an annual fee pays off, estimate rewards, compare Canadian credit cards and look up insurance coverage.";
export const metadata = { title, description, alternates: { canonical: "/tools" },
  openGraph: { title, description, url: "https://www.clearfin.ca/tools" } };

const tools = [
  ["/tools/grocery-card-finder", "Grocery store card finder", "Compare rewards after fees and spending caps at the stores where you buy groceries.", "M3 10h18l-2 11H5zM7 10l4-7M17 10l-4-7M9 14v3M15 14v3"],
  ["/tools/two-card-calculator", "Two-card calculator", "See how much more a second card could earn after fees and which card to use for each purchase.", "M3 8h14v12H3zM3 12h14M7 5V3h14v12h-1"],
  ["/tools/costco-rewards-calculator", "Costco rewards calculator", "Compare warehouse, online and gas rewards with a flat-rate card using your Costco budget.", "M2 4h3l3 12h11l3-9H6M10 20h.1M18 20h.1"],
  ["/tools/annual-fee-calculator", "Annual fee calculator", "See how much you’d need to spend to cover a fee and how a monthly rewards cap changes the answer.", "M4 18h16M6 14l5-5 3 3 5-7M14 5h5v5"],
  ["/credit-card-calculator-canada", "Rewards calculator", "Use your monthly budget or try a sample to see which cards could earn you more after fees.", "M5 3h14v18H5zM8 7h8M8 12h2m4 0h2M8 16h2m4 0h2"],
  ["/compare-credit-cards-canada", "Compare cards", "Put cards side by side to compare fees, rewards and benefits.", "M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4"],
  ["/coverage", "Coverage checker", "Look up your card’s insurance and see which terms matter for your situation.", "M12 3 4 6v5q0 7 8 10 8-3 8-10V6zM8 11l3 3 5-5"],
  ["/coverage/trip-planner", "Trip planner", "Check your card’s travel insurance against the details of your next trip.", "M3 7h18v13H3zM9 7V4h6v3M7 7v13M17 7v13"],
];

export default function Tools() {
  return <><Nav /><main className={s.wrap}>
    <span className={s.label}>ClearFin tools</span>
    <h1>Credit card tools for Canadians</h1>
    <p>Start with the decision you’re making. All tools are free to use.</p>
    <div className={s.tiles}>{tools.map(([url, name, copy, path]) =>
      <Link key={url} href={url} className={s.tile}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path}/></svg>
        <h2>{name} <span aria-hidden="true">→</span></h2><p>{copy}</p>
      </Link>)}</div>
  </main><SiteFooter /></>;
}
