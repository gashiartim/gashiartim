function hslToHex(h: number, s: number, l: number): string {
  const saturation = s / 100;
  const lightness = l / 100;
  const chroma = saturation * Math.min(lightness, 1 - lightness);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function mix(from: string, to: string, amount: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return `#${a
    .map((channel, i) =>
      Math.round(channel + (b[i] - channel) * amount)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export const color = {
  bg: hslToHex(222, 33, 5),
  surface: hslToHex(226, 34, 10),
  surfaceMuted: hslToHex(226, 28, 8),
  elevated: hslToHex(226, 32, 13),
  border: hslToHex(226, 25, 22),
  borderMuted: hslToHex(226, 20, 16),
  primary: hslToHex(229, 89, 61),
  primaryHover: hslToHex(229, 89, 68),
  accent: hslToHex(188, 95, 51),
  text: hslToHex(222, 24, 98),
  textMuted: hslToHex(214, 25, 80),
  textDim: hslToHex(219, 17, 65),
} as const;

export const layout = {
  width: 840,
  inset: 6,
  padding: 40,
  radius: 18,
} as const;
