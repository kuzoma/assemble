import {
  Clapperboard,
  Coffee,
  Gamepad2,
  PartyPopper,
  ShoppingBasket,
  SlidersHorizontal,
  TreePalm,
  UtensilsCrossed,
  type LucideProps,
} from "lucide-react";
import type { OutingPreset } from "@/lib/presets";

const ICON_MAP: Record<OutingPreset["iconName"], React.ComponentType<LucideProps>> = {
  TreePalm,
  Clapperboard,
  UtensilsCrossed,
  Coffee,
  PartyPopper,
  Gamepad2,
  ShoppingBasket,
  SlidersHorizontal,
};

interface PresetIconProps extends LucideProps {
  name: OutingPreset["iconName"];
}

export function PresetIcon({ name, className, strokeWidth = 1.75, ...props }: PresetIconProps) {
  const IconComponent = ICON_MAP[name] ?? Coffee;
  return (
    <IconComponent
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}
