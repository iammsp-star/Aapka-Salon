import {
  Scissors,
  Sparkles,
  Palette,
  Droplet,
  Wind,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  scissors: Scissors,
  sparkles: Sparkles,
  palette: Palette,
  droplet: Droplet,
  beard: Wind,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP[name] ?? Scissors;
  return <Icon className={className} />;
}