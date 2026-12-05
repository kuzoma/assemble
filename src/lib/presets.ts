export type PresetId =
  | "beach"
  | "movie"
  | "restaurant"
  | "get-together"
  | "party"
  | "game-outing"
  | "picnic"
  | "custom";

export type BlockType = "date_poll" | "place_poll" | "bring_list" | "notes";

export type AccentKey =
  | "teal"
  | "indigo"
  | "coral"
  | "amber"
  | "rose"
  | "cobalt"
  | "sage"
  | "slate"
  | "red";

export interface AccentPalette {
  key: AccentKey;
  label: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  accentInk: string;
}

export interface OutingPreset {
  id: PresetId;
  name: string;
  summary: string;
  accentKey: AccentKey;
  iconName:
    | "TreePalm"
    | "Clapperboard"
    | "UtensilsCrossed"
    | "Coffee"
    | "PartyPopper"
    | "Gamepad2"
    | "ShoppingBasket"
    | "SlidersHorizontal";
  defaultBlocks: BlockType[];
  starterItems: string[];
  placeholderTitle: string;
  placeholderNote: string;
  placePollTitle: string;
  placePollHint: string;
  sampleDateOptions: string[];
  samplePlaceOptions: string[];
}

export const ACCENT_PALETTES: Record<AccentKey, AccentPalette> = {
  teal: {
    key: "teal",
    label: "Ocean Teal",
    accent: "#0E7490",
    accentHover: "#155E75",
    accentSoft: "#ECFEFF",
    accentBorder: "#A5F3FC",
    accentInk: "#164E63",
  },
  indigo: {
    key: "indigo",
    label: "Cinema Indigo",
    accent: "#2B3A67",
    accentHover: "#1E2A4A",
    accentSoft: "#EEF2FF",
    accentBorder: "#C7D2FE",
    accentInk: "#1E2A4A",
  },
  coral: {
    key: "coral",
    label: "Warm Coral",
    accent: "#C2410C",
    accentHover: "#9A3412",
    accentSoft: "#FFF7ED",
    accentBorder: "#FED7AA",
    accentInk: "#7C2D12",
  },
  amber: {
    key: "amber",
    label: "Warm Terracotta",
    accent: "#B45309",
    accentHover: "#92400E",
    accentSoft: "#FFFBEB",
    accentBorder: "#FDE68A",
    accentInk: "#78350F",
  },
  rose: {
    key: "rose",
    label: "Vibrant Rose",
    accent: "#BE185D",
    accentHover: "#9D174D",
    accentSoft: "#FFF1F2",
    accentBorder: "#FECDD3",
    accentInk: "#831843",
  },
  cobalt: {
    key: "cobalt",
    label: "Crisp Cobalt",
    accent: "#1D4ED8",
    accentHover: "#1E40AF",
    accentSoft: "#EFF6FF",
    accentBorder: "#BFDBFE",
    accentInk: "#1E3A8A",
  },
  sage: {
    key: "sage",
    label: "Fresh Sage",
    accent: "#2F6F4E",
    accentHover: "#23533A",
    accentSoft: "#ECFDF5",
    accentBorder: "#A7F3D0",
    accentInk: "#1B4332",
  },
  slate: {
    key: "slate",
    label: "Architectural Slate",
    accent: "#334155",
    accentHover: "#1E293B",
    accentSoft: "#F1F5F9",
    accentBorder: "#CBD5E1",
    accentInk: "#0F172A",
  },
  red: {
    key: "red",
    label: "Picnic Gingham Red",
    accent: "#C81E1E",
    accentHover: "#991B1B",
    accentSoft: "#FEF2F2",
    accentBorder: "#FECACA",
    accentInk: "#7F1D1D",
  },
};

export const BLOCK_DEFINITIONS: Record<
  BlockType,
  { id: BlockType; label: string; description: string }
> = {
  date_poll: {
    id: "date_poll",
    label: "Date & time poll",
    description: "Propose options and see which day fits everyone",
  },
  place_poll: {
    id: "place_poll",
    label: "Place or activity vote",
    description: "Collect suggestions with optional links and upvote live",
  },
  bring_list: {
    id: "bring_list",
    label: "Shared bring list",
    description: "Checklist where friends claim items so nothing doubles up",
  },
  notes: {
    id: "notes",
    label: "Logistics & notes",
    description: "Meeting spot, parking details, dietary notes, or house rules",
  },
};

export const OUTING_PRESETS: OutingPreset[] = [
  {
    id: "beach",
    name: "Beach",
    summary: "Pick a sunny window, vote on the shoreline, and split up the cooler and shade.",
    accentKey: "teal",
    iconName: "TreePalm",
    defaultBlocks: ["date_poll", "place_poll", "bring_list", "notes"],
    starterItems: ["Cooler & ice", "Sunscreen", "Extra towels", "Portable speaker", "Cold fruit & snacks"],
    placeholderTitle: "Saturday beach afternoon",
    placeholderNote: "Meet near lifeguard stand 3 around 1:00 PM. Street parking fills fast after noon.",
    placePollTitle: "Shoreline or beach vote",
    placePollHint: "North Cove Beach, Sunset Cliffs...",
    sampleDateOptions: ["Sat, Jul 18 at 1:00 PM", "Sun, Jul 19 at 11:30 AM"],
    samplePlaceOptions: ["North Cove Beach", "Lighthouse Point"],
  },
  {
    id: "movie",
    name: "Movie",
    summary: "Line up showtimes, vote on what to watch, and lock seats before the good row goes.",
    accentKey: "indigo",
    iconName: "Clapperboard",
    defaultBlocks: ["date_poll", "place_poll", "notes"],
    starterItems: [],
    placeholderTitle: "Friday night screening",
    placeholderNote: "Grabbing tacos next door 45 minutes before trailers start.",
    placePollTitle: "Movie & theater vote",
    placePollHint: "Film title + cinema name...",
    sampleDateOptions: ["Fri at 7:15 PM show", "Sat at 8:00 PM IMAX"],
    samplePlaceOptions: ["Dune Messiah (Metro Cinema)", "The Odyssey (Plaza 8)"],
  },
  {
    id: "restaurant",
    name: "Restaurant",
    summary: "Settle on a table, compare menus, and collect dietary notes before booking.",
    accentKey: "coral",
    iconName: "UtensilsCrossed",
    defaultBlocks: ["date_poll", "place_poll", "notes"],
    starterItems: [],
    placeholderTitle: "Friday dinner catch-up",
    placeholderNote: "Drop any allergies or vegetarian notes here before I book the table.",
    placePollTitle: "Restaurant or cuisine vote",
    placePollHint: "Osteria Luca, Kazu Ramen...",
    sampleDateOptions: ["Fri at 7:30 PM", "Sat at 8:00 PM"],
    samplePlaceOptions: ["Kazu Ramen House", "Bistro Marlowe"],
  },
  {
    id: "get-together",
    name: "Get-Together",
    summary: "Low-key hangout where everyone votes on the plan and grabs something on the way.",
    accentKey: "amber",
    iconName: "Coffee",
    defaultBlocks: ["date_poll", "place_poll", "bring_list", "notes"],
    starterItems: ["Drinks", "Snacks & dips"],
    placeholderTitle: "Sunday catch-up crew",
    placeholderNote: "Super casual, come whenever you finish errands.",
    placePollTitle: "Spot or activity vote",
    placePollHint: "Backyard patio, Coffee roasters, Bowling...",
    sampleDateOptions: ["Sat at 4:00 PM", "Sun at 3:00 PM"],
    samplePlaceOptions: ["Sam's patio", "Harbor Boardwalk"],
  },
  {
    id: "party",
    name: "Party",
    summary: "Share the address, track RSVPs, and let guests claim drinks, ice, and music.",
    accentKey: "rose",
    iconName: "PartyPopper",
    defaultBlocks: ["date_poll", "bring_list", "notes"],
    starterItems: ["Bagged ice", "Sparkling & mixers", "Cups & napkins", "Shared playlist", "Finger food"],
    placeholderTitle: "Rooftop birthday kickback",
    placeholderNote: "Buzzer #402 at the side gate. Quiet hours start on the terrace at 11 PM.",
    placePollTitle: "Venue vote",
    placePollHint: "Apartment rooftop, Karaoke room...",
    sampleDateOptions: ["Sat at 8:30 PM", "Fri at 9:00 PM"],
    samplePlaceOptions: ["Maya's rooftop"],
  },
  {
    id: "game-outing",
    name: "Game Outing",
    summary: "Vote on board games, co-op nights, or arcade spots and see who has extra controllers.",
    accentKey: "cobalt",
    iconName: "Gamepad2",
    defaultBlocks: ["date_poll", "place_poll", "bring_list", "notes"],
    starterItems: ["Extra controllers", "Board games", "Table snacks"],
    placeholderTitle: "Thursday game night",
    placeholderNote: "Winner picks the Tiebreaker round. Doors open at 6:30 PM.",
    placePollTitle: "Game or venue vote",
    placePollHint: "Catan + Mario Kart at Leo's, Pixel Arcade...",
    sampleDateOptions: ["Thu at 7:00 PM", "Sat at 6:00 PM"],
    samplePlaceOptions: ["Mario Kart + Catan at Leo's", "Token Tabletop Cafe"],
  },
  {
    id: "picnic",
    name: "Picnic",
    summary: "Choose a park lawn, coordinate blankets and baskets, and check who is coming.",
    accentKey: "red",
    iconName: "ShoppingBasket",
    defaultBlocks: ["date_poll", "place_poll", "bring_list", "notes"],
    starterItems: ["Picnic blankets", "Basket & plates", "Chilled drinks", "Outdoor games"],
    placeholderTitle: "Botanical garden picnic",
    placeholderNote: "Setting up under the oak trees by the west fountain.",
    placePollTitle: "Park or lawn vote",
    placePollHint: "Meadowview Park, Riverfront Lawn...",
    sampleDateOptions: ["Sat at 12:30 PM", "Sun at 1:00 PM"],
    samplePlaceOptions: ["Meadowview West Lawn", "Cedar Overlook Park"],
  },
  {
    id: "custom",
    name: "Custom",
    summary: "Start from a blank slate, pick an accent color, and switch on only the blocks you want.",
    accentKey: "slate",
    iconName: "SlidersHorizontal",
    defaultBlocks: ["date_poll", "place_poll", "bring_list", "notes"],
    starterItems: [],
    placeholderTitle: "Weekend climb + brunch",
    placeholderNote: "Add meeting time, gear notes, or links for everyone.",
    placePollTitle: "Place or activity vote",
    placePollHint: "Add an option for the crew...",
    sampleDateOptions: ["Saturday morning", "Sunday afternoon"],
    samplePlaceOptions: ["Bouldering gym"],
  },
];

export function getPresetById(id?: string | null): OutingPreset {
  return OUTING_PRESETS.find((p) => p.id === id) ?? OUTING_PRESETS[0];
}
