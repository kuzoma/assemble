import {
  Blocks,
  ChefHat,
  Clapperboard,
  Coffee,
  Dice5,
  Film,
  Gamepad2,
  MessageCircle,
  Music,
  PartyPopper,
  Sandwich,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Ticket,
  TreePalm,
  Trees,
  Users,
  UtensilsCrossed,
  Waves,
  Wine,
  type LucideProps,
} from "lucide-react";
import type { PresetId } from "@/lib/presets";

interface TrioConfig {
  Center: React.ComponentType<LucideProps>;
  Left: React.ComponentType<LucideProps>;
  Right: React.ComponentType<LucideProps>;
}

const EMBLEM_TRIOS: Record<PresetId, TrioConfig> = {
  beach: { Center: TreePalm, Left: Sun, Right: Waves },
  movie: { Center: Clapperboard, Left: Ticket, Right: Film },
  restaurant: { Center: UtensilsCrossed, Left: Wine, Right: ChefHat },
  "get-together": { Center: Coffee, Left: Users, Right: MessageCircle },
  party: { Center: PartyPopper, Left: Music, Right: Sparkles },
  "game-outing": { Center: Gamepad2, Left: Dice5, Right: Sparkles },
  picnic: { Center: ShoppingBasket, Left: Trees, Right: Sandwich },
  custom: { Center: SlidersHorizontal, Left: Blocks, Right: Sparkles },
};

export function PresetEmblem({ presetId }: { presetId: PresetId }) {
  const { Center, Left, Right } = EMBLEM_TRIOS[presetId] ?? EMBLEM_TRIOS.beach;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-accent-border/80 bg-accent-soft/85"
    >
      {/* Left companion motif */}
      <span className="emblem-side-left flex h-9 w-9 -translate-x-2 translate-y-1 items-center justify-center rounded-lg border border-accent-border/70 bg-surface/85 text-accent-ink/75">
        <Left className="h-4 w-4" strokeWidth={1.75} />
      </span>

      {/* Primary centerpiece motif */}
      <span className="emblem-center z-10 flex h-13 w-13 items-center justify-center rounded-xl border border-accent-border bg-surface text-accent shadow-xs">
        <Center className="h-6 w-6" strokeWidth={1.85} />
      </span>

      {/* Right companion motif */}
      <span className="emblem-side-right flex h-9 w-9 translate-x-2 translate-y-1 items-center justify-center rounded-lg border border-accent-border/70 bg-surface/85 text-accent-ink/75">
        <Right className="h-4 w-4" strokeWidth={1.75} />
      </span>
    </div>
  );
}
