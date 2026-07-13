import {
  Zap, Shield, Target, LayoutDashboard, Wind, BatteryCharging, Cpu,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Maps a part name to its telemetry icon. Shared by the parts dock and drawers. */
export function getPartIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('engine') || n.includes('powertrain') || n.includes('motor') ||
      n.includes('v8') || n.includes('v12') || n.includes('w16') || n.includes('hybrid') ||
      n.includes('electric') || n.includes('turbo') || n.includes('direct')) return Zap;
  if (n.includes('body') || n.includes('shell') || n.includes('monocoque')) return Shield;
  if (n.includes('wheel') || n.includes('brake') || n.includes('tyre')) return Target;
  if (n.includes('interior') || n.includes('cabin') || n.includes('cockpit')) return LayoutDashboard;
  if (n.includes('induction') || n.includes('air') || n.includes('intake')) return Wind;
  if (n.includes('battery')) return BatteryCharging;
  return Cpu;
}
