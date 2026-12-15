export const defaultColors = Object.freeze({
  primary: "#2383e2",
  secondary: "#252525",
  tertiary: "#e9e9e7",
});
export function normalizeHex(value, label = "Color") {
  if (
    typeof value !== "string" ||
    !/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value.trim())
  )
    throw new Error(
      label + " must be a hex color such as #2383e2 (#RGB or #RRGGBB).",
    );
  const hex = value.trim().toLowerCase();
  return hex.length === 4
    ? "#" + [...hex.slice(1)].map((c) => c + c).join("")
    : hex;
}
const rgb = (color) =>
  color
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16));
const mix = (from, to, amount) =>
  "#" +
  rgb(from)
    .map((channel, index) =>
      Math.round(channel + (rgb(to)[index] - channel) * amount)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
function luminance(color) {
  const [r, g, b] = rgb(color).map((v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
export function contrastRatio(a, b) {
  const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
function foregroundFor(background) {
  return ["#17201b", "#ffffff", "#000000"].find(
    (text) => contrastRatio(background, text) >= 4.5,
  );
}
function readableAccent(color, background) {
  const target = foregroundFor(background);
  for (let step = 0; step <= 20; step++) {
    const candidate = mix(color, target, step / 20);
    if (contrastRatio(candidate, background) >= 4.5) return candidate;
  }
  return target;
}
export function getTheme(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Use primary, secondary, and tertiary hex colors.");
  const palette = Object.fromEntries(
    Object.entries(defaultColors).map(([key, fallback]) => [
      key,
      normalizeHex(input[key] ?? fallback, key[0].toUpperCase() + key.slice(1)),
    ]),
  );
  const { primary, secondary, tertiary } = palette;
  const standard = Object.entries(defaultColors).every(
    ([key, value]) => palette[key] === value,
  );
  const background = mix(primary, "#ffffff", 0.94),
    surface = mix(primary, "#ffffff", 0.98),
    foreground = foregroundFor(background);
  const muted = mix(tertiary, "#ffffff", 0.88),
    notice = mix(tertiary, "#ffffff", 0.8);
  const darkBackground = mix(secondary, "#080c0a", 0.86),
    darkCard = mix(secondary, "#111713", 0.82),
    darkForeground = foregroundFor(darkBackground),
    darkNotice = mix(tertiary, darkCard, 0.9);
  return {
    palette,
    colors: {
      background,
      foreground,
      card: "#ffffff",
      primary,
      "primary-foreground": foregroundFor(primary),
      secondary,
      "secondary-foreground": foregroundFor(secondary),
      tertiary,
      "tertiary-foreground": foregroundFor(tertiary),
      muted,
      "muted-foreground": mix(foreground, background, 0.25),
      border: mix(primary, foreground, 0.18),
      ring: readableAccent(primary, background),
      story: secondary,
      "story-foreground": foregroundFor(secondary),
      "story-accent": readableAccent(tertiary, secondary),
      "story-muted": mix(foregroundFor(secondary), secondary, 0.15),
      surface,
      quiet: mix(foreground, background, 0.35),
      link: readableAccent(primary, surface),
      notice,
      "notice-foreground": foregroundFor(notice),
      "notice-border": mix(tertiary, foreground, 0.18),
      decoration: mix(tertiary, "#ffffff", 0.4),
      ...(standard && {
        background: "#ffffff",
        foreground: "#37352f",
        surface: "#ffffff",
        card: "#f7f7f5",
        muted: "#efefed",
        border: "#e6e6e4",
        quiet: "#70706c",
        "muted-foreground": "#64645f",
        link: "#1869ae",
        ring: "#2383e2",
        notice: "#eaf4fc",
        "notice-border": "#c6def4",
        "notice-foreground": "#185c97",
      }),
    },
    darkColors: {
      background: darkBackground,
      foreground: darkForeground,
      card: darkCard,
      primary,
      "primary-foreground": foregroundFor(primary),
      secondary,
      "secondary-foreground": foregroundFor(secondary),
      tertiary,
      "tertiary-foreground": foregroundFor(tertiary),
      muted: mix(tertiary, darkBackground, 0.92),
      "muted-foreground": mix(darkForeground, darkBackground, 0.22),
      border: mix(darkCard, darkForeground, 0.18),
      ring: readableAccent(primary, darkBackground),
      story: mix(secondary, "#080c0a", 0.65),
      "story-foreground": foregroundFor(mix(secondary, "#080c0a", 0.65)),
      "story-accent": readableAccent(tertiary, mix(secondary, "#080c0a", 0.65)),
      "story-muted": mix(darkForeground, darkBackground, 0.2),
      surface: darkBackground,
      quiet: mix(darkForeground, darkBackground, 0.3),
      link: readableAccent(primary, darkBackground),
      notice: darkNotice,
      "notice-foreground": foregroundFor(darkNotice),
      "notice-border": mix(darkNotice, darkForeground, 0.2),
      decoration: mix(tertiary, darkBackground, 0.7),
      ...(standard && {
        background: "#191919",
        foreground: "#eeeeec",
        surface: "#191919",
        card: "#202020",
        muted: "#2c2c2c",
        border: "#373737",
        quiet: "#a2a2a2",
        "muted-foreground": "#b7b7b7",
        link: "#62aaf3",
        ring: "#529cca",
        notice: "#23384d",
        "notice-border": "#395976",
        "notice-foreground": "#91c6ff",
      }),
    },
  };
}
export function themeCss(theme) {
  return (
    "/* Your three brand colors; supporting shades and readable text are derived. */\n:root {\n" +
    Object.entries(theme.colors)
      .map(([key, value]) => "  --theme-" + key + ": " + value + ";")
      .join("\n") +
    "\n  --theme-surface-alpha: #ffffffb0;\n  --theme-destructive: #a63b3b;\n}\n\n.dark {\n" +
    Object.entries(theme.darkColors)
      .map(([key, value]) => "  --theme-" + key + ": " + value + ";")
      .join("\n") +
    "\n  --theme-surface-alpha: " +
    theme.darkColors.card +
    "e6;\n  --theme-destructive: #e98787;\n}\n"
  );
}
