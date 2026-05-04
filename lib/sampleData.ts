import { SankeyNode, SankeyLink } from "./types";
import { PALETTES } from "./palettes";

export interface Preset {
  id: string;
  name: string;
  description: string;
  emoji: string;
  links: SankeyLink[];
}

export const PRESETS: Preset[] = [
  {
    id: "ecommerce",
    name: "E-commerce funnel",
    description: "Visitors → product views → checkout",
    emoji: "🛒",
    links: [
      { source: "Homepage", target: "Product Page", value: 4500 },
      { source: "Homepage", target: "Search", value: 3200 },
      { source: "Homepage", target: "Categories", value: 2100 },
      { source: "Homepage", target: "Bounced", value: 1200 },
      { source: "Search", target: "Product Page", value: 2800 },
      { source: "Categories", target: "Product Page", value: 1600 },
      { source: "Product Page", target: "Add to Cart", value: 3200 },
      { source: "Product Page", target: "Reviews", value: 1800 },
      { source: "Product Page", target: "Bounced", value: 1500 },
      { source: "Reviews", target: "Add to Cart", value: 800 },
      { source: "Add to Cart", target: "Checkout", value: 2800 },
      { source: "Add to Cart", target: "Abandoned Cart", value: 1200 },
      { source: "Checkout", target: "Purchase", value: 2200 },
      { source: "Checkout", target: "Abandoned Cart", value: 600 },
    ],
  },
  {
    id: "ai-conversations",
    name: "AI conversations",
    description: "Conversation outcomes through an AI assistant",
    emoji: "💬",
    links: [
      { source: "All Conversations", target: "AI Handled", value: 6800 },
      { source: "All Conversations", target: "Human Handed Off", value: 3200 },
      { source: "AI Handled", target: "Resolved", value: 5100 },
      { source: "AI Handled", target: "Escalated", value: 1100 },
      { source: "AI Handled", target: "Pending", value: 600 },
      { source: "Human Handed Off", target: "Resolved", value: 2400 },
      { source: "Human Handed Off", target: "Escalated", value: 800 },
      { source: "Resolved", target: "Satisfied", value: 5800 },
      { source: "Resolved", target: "Neutral", value: 1200 },
      { source: "Resolved", target: "Unsatisfied", value: 500 },
      { source: "Escalated", target: "Satisfied", value: 800 },
      { source: "Escalated", target: "Neutral", value: 700 },
      { source: "Escalated", target: "Unsatisfied", value: 400 },
    ],
  },
  {
    id: "energy",
    name: "Energy budget",
    description: "Sources flowing to end uses (TWh)",
    emoji: "⚡",
    links: [
      { source: "Solar", target: "Electricity", value: 850 },
      { source: "Wind", target: "Electricity", value: 1100 },
      { source: "Hydro", target: "Electricity", value: 720 },
      { source: "Nuclear", target: "Electricity", value: 600 },
      { source: "Natural Gas", target: "Electricity", value: 1400 },
      { source: "Natural Gas", target: "Heating", value: 900 },
      { source: "Coal", target: "Electricity", value: 1800 },
      { source: "Oil", target: "Transport", value: 2200 },
      { source: "Oil", target: "Industry", value: 600 },
      { source: "Electricity", target: "Residential", value: 2100 },
      { source: "Electricity", target: "Commercial", value: 1700 },
      { source: "Electricity", target: "Industry", value: 2670 },
      { source: "Heating", target: "Residential", value: 600 },
      { source: "Heating", target: "Commercial", value: 300 },
    ],
  },
  {
    id: "onboarding",
    name: "User onboarding",
    description: "Sign-up flow with drop-offs",
    emoji: "🚀",
    links: [
      { source: "Sign Up", target: "Email Verified", value: 8500 },
      { source: "Sign Up", target: "Dropped", value: 1500 },
      { source: "Email Verified", target: "Profile Setup", value: 7200 },
      { source: "Email Verified", target: "Dropped", value: 1300 },
      { source: "Profile Setup", target: "Tutorial", value: 5800 },
      { source: "Profile Setup", target: "Skipped Tutorial", value: 1400 },
      { source: "Tutorial", target: "First Action", value: 5200 },
      { source: "Tutorial", target: "Dropped", value: 600 },
      { source: "Skipped Tutorial", target: "First Action", value: 900 },
      { source: "Skipped Tutorial", target: "Dropped", value: 500 },
      { source: "First Action", target: "Activated", value: 4800 },
      { source: "First Action", target: "Dropped", value: 1300 },
    ],
  },
];

export function getPreset(id: string): Preset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

/**
 * Derive node list from the links so source/target names always exist as nodes.
 * Preserves insertion order of first appearance.
 */
export function deriveNodesFromLinks(
  links: SankeyLink[],
  palette: string
): SankeyNode[] {
  const colors = PALETTES[palette] ?? PALETTES.vercel;
  const seen = new Map<string, number>();
  for (const link of links) {
    if (!seen.has(link.source)) seen.set(link.source, seen.size);
    if (!seen.has(link.target)) seen.set(link.target, seen.size);
  }
  return Array.from(seen.entries()).map(([name, idx]) => ({
    name,
    itemStyle: { color: colors[idx % colors.length] },
  }));
}

export function createSampleNodes(palette: string): SankeyNode[] {
  return deriveNodesFromLinks(PRESETS[0].links, palette);
}

export const SAMPLE_LINKS: SankeyLink[] = PRESETS[0].links;
