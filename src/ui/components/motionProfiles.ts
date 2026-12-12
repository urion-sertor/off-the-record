import type { AiAtmospherePreset, AiMotionProfile } from '../../core/ai';

export interface MotionTimingSpec {
  duration: number;
  blockDuration: number;
  yOffset: number;
  stagger: number;
  ease: readonly [number, number, number, number];
}

export const MOTION_PROFILE_SPECS: Record<AiMotionProfile, MotionTimingSpec> = {
  high_voltage: {
    duration: 0.36,
    blockDuration: 0.28,
    yOffset: 14,
    stagger: 0.05,
    ease: [0.16, 1, 0.3, 1],
  },
  nocturnal_pulse: {
    duration: 0.48,
    blockDuration: 0.38,
    yOffset: 12,
    stagger: 0.07,
    ease: [0.22, 1, 0.36, 1],
  },
  vinyl_drift: {
    duration: 0.62,
    blockDuration: 0.5,
    yOffset: 10,
    stagger: 0.09,
    ease: [0.25, 0.9, 0.35, 1],
  },
  velvet_slow: {
    duration: 0.72,
    blockDuration: 0.58,
    yOffset: 8,
    stagger: 0.11,
    ease: [0.33, 1, 0.68, 1],
  },
};

export function getMotionTiming(profile?: AiMotionProfile | null): MotionTimingSpec {
  return profile ? MOTION_PROFILE_SPECS[profile] : MOTION_PROFILE_SPECS.nocturnal_pulse;
}

export const ATMOSPHERE_COVER_GRADIENT: Record<AiAtmospherePreset, string> = {
  vermilion_heat:
    'radial-gradient(70% 130% at 10% 0%, rgba(226, 88, 62, 0.14) 0%, rgba(22, 20, 18, 0.45) 55%, transparent 100%)',
  amber_tape:
    'radial-gradient(70% 130% at 10% 0%, rgba(200, 162, 90, 0.14) 0%, rgba(22, 20, 18, 0.45) 55%, transparent 100%)',
  midnight_vinyl:
    'radial-gradient(70% 130% at 15% 0%, rgba(242, 237, 228, 0.07) 0%, rgba(22, 20, 18, 0.5) 55%, transparent 100%)',
  silver_static:
    'radial-gradient(70% 130% at 85% 0%, rgba(200, 162, 90, 0.09) 0%, rgba(226, 88, 62, 0.07) 45%, transparent 100%)',
};

export function computeBeatPeriodSeconds(tempoBpm: number | null): number {
  const safeBpm =
    tempoBpm !== null && Number.isFinite(tempoBpm) && tempoBpm > 0
      ? Math.max(60, Math.min(180, tempoBpm))
      : 112;
  return Number((60 / safeBpm).toFixed(3));
}
