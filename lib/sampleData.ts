import { SankeyNode, SankeyLink } from "./types";
import { PALETTES } from "./palettes";

export function createSampleNodes(palette: string): SankeyNode[] {
  const colors = PALETTES[palette] || PALETTES.amplitude;
  const names = [
    "Homepage",
    "Search Results",
    "Categories",
    "Product Page",
    "Reviews",
    "Wishlist",
    "Add to Cart",
    "Save for Later",
    "Remove Item",
    "Checkout",
    "Purchase",
    "Abandon",
    "Exit (Homepage)",
    "Exit (Product Page)",
  ];
  return names.map((name, i) => ({
    name,
    itemStyle: { color: colors[i % colors.length] },
  }));
}

export const SAMPLE_LINKS: SankeyLink[] = [
  { source: "Homepage", target: "Product Page", value: 4500 },
  { source: "Homepage", target: "Search Results", value: 3200 },
  { source: "Homepage", target: "Categories", value: 2100 },
  { source: "Homepage", target: "Exit (Homepage)", value: 1200 },
  { source: "Search Results", target: "Product Page", value: 2800 },
  { source: "Categories", target: "Product Page", value: 1600 },
  { source: "Product Page", target: "Add to Cart", value: 3200 },
  { source: "Product Page", target: "Reviews", value: 1800 },
  { source: "Product Page", target: "Wishlist", value: 900 },
  { source: "Product Page", target: "Exit (Product Page)", value: 1500 },
  { source: "Reviews", target: "Add to Cart", value: 800 },
  { source: "Wishlist", target: "Add to Cart", value: 400 },
  { source: "Add to Cart", target: "Checkout", value: 2800 },
  { source: "Add to Cart", target: "Save for Later", value: 600 },
  { source: "Add to Cart", target: "Remove Item", value: 500 },
  { source: "Save for Later", target: "Checkout", value: 300 },
  { source: "Checkout", target: "Purchase", value: 2200 },
  { source: "Checkout", target: "Abandon", value: 900 },
];
