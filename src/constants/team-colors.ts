import type { BrandColor, TeamColorPalette } from "@/types/team-color";
import type { TeamId } from "@/types/team";

function brandColor(name: string, hex: BrandColor["hex"]): BrandColor {
  if (hex.length !== 7 || !/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    throw new Error(`Invalid HEX value for ${name}: ${hex}`);
  }

  return { name, hex };
}

// APBA Official Branding & Uniform Specifications v1.1
export const teamColors = {
  "manila-lakans": {
    primary: brandColor("Royal Blue", "#173B70"),
    secondary: brandColor("Gold", "#F2C14E"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Flag Red", "#CE1126"),
    supplemental: brandColor("Midnight Navy", "#091D36"),
  },
  "jakarta-garuda": {
    primary: brandColor("Crimson", "#C62828"),
    secondary: brandColor("Black", "#171717"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Garuda Gold", "#C9A227"),
    supplemental: brandColor("Batik Brown", "#795039"),
  },
  "bangkok-guardians": {
    primary: brandColor("Burgundy", "#702B3A"),
    secondary: brandColor("Gold", "#D4AF37"),
    accent: brandColor("Cream", "#F3E9D2"),
    alternate: brandColor("Temple Green", "#146B50"),
    supplemental: brandColor("Royal Navy", "#182B49"),
  },
  "singapore-lions": {
    primary: brandColor("Red", "#A6192E"),
    secondary: brandColor("Champagne Gold", "#D9C49A"),
    accent: brandColor("Black", "#171717"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Garden Green", "#007A53"),
  },
  "saigon-navigators": {
    primary: brandColor("Deep Teal", "#087E8B"),
    secondary: brandColor("Copper", "#B87333"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("River Navy", "#123047"),
    supplemental: brandColor("Heritage Yellow", "#E4B844"),
  },
  "cebu-voyagers": {
    primary: brandColor("Ocean Blue", "#0077B6"),
    secondary: brandColor("Coral", "#F08080"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Island Navy", "#142D4E"),
    supplemental: brandColor("Tropical Gold", "#F4C542"),
  },
  "yangon-golden-eagles": {
    primary: brandColor("Golden Yellow", "#D4A017"),
    secondary: brandColor("Dark Brown", "#4B3621"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Pagoda Maroon", "#842D40"),
    supplemental: brandColor("Jade Green", "#247A59"),
  },
  "davao-phoenix": {
    primary: brandColor("Magenta", "#C2185B"),
    secondary: brandColor("Amber", "#FFB300"),
    accent: brandColor("Black", "#171717"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Orchid Violet", "#763F98"),
  },
  "johor-mariners": {
    primary: brandColor("Malachite Green", "#006B45"),
    secondary: brandColor("Ice Grey", "#DCE6E1"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Marine Blue", "#173B70"),
    supplemental: brandColor("Johor Red", "#C8102E"),
  },
  "da-nang-waves": {
    primary: brandColor("Sky Blue", "#64B5F6"),
    secondary: brandColor("Sunset Orange", "#F28C28"),
    accent: brandColor("Navy", "#172554"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Dragon Gold", "#E9B949"),
  },
  "manila-bayhawks": {
    primary: brandColor("Bay Green", "#176B55"),
    secondary: brandColor("Copper", "#B87333"),
    accent: brandColor("Cream", "#F3E9D2"),
    alternate: brandColor("Bay Navy", "#15384D"),
    supplemental: brandColor("Sunset Gold", "#E5B54B"),
  },
  "jakarta-capitals": {
    primary: brandColor("Electric Blue", "#2878D0"),
    secondary: brandColor("Charcoal", "#292929"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Monas Gold", "#D4AF37"),
    supplemental: brandColor("Betawi Green", "#20834D"),
  },
  "bangkok-emeralds": {
    primary: brandColor("Emerald", "#00866A"),
    secondary: brandColor("Black", "#202020"),
    accent: brandColor("Silver", "#C0C0C0"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Temple Gold", "#D4AF37"),
  },
  "kuala-lumpur-skyliners": {
    primary: brandColor("Violet", "#5B2C83"),
    secondary: brandColor("Silver", "#C0C0C0"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Midnight Black", "#171717"),
    supplemental: brandColor("Hibiscus Red", "#C8102E"),
  },
  "hanoi-dragons": {
    primary: brandColor("Imperial Red", "#B71C1C"),
    secondary: brandColor("Black", "#171717"),
    accent: brandColor("Gold", "#D4AF37"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Lake Jade", "#277A60"),
  },
  "surabaya-sharks": {
    primary: brandColor("Deep Ocean Blue", "#006994"),
    secondary: brandColor("Silver", "#B0BEC5"),
    accent: brandColor("White", "#FFFFFF"),
    alternate: brandColor("Deep Navy", "#172554"),
    supplemental: brandColor("Crocodile Green", "#26734D"),
  },
  "bandung-volcanoes": {
    primary: brandColor("Volcanic Orange", "#E65100"),
    secondary: brandColor("Charcoal", "#292929"),
    accent: brandColor("Red", "#C62828"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Ash Grey", "#757575"),
  },
  "phnom-penh-naga": {
    primary: brandColor("Royal Purple", "#6A1B9A"),
    secondary: brandColor("Silver", "#BFC3C7"),
    accent: brandColor("Black", "#171717"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Khmer Gold", "#D4AF37"),
  },
  "chiang-mai-highlanders": {
    primary: brandColor("Mountain Purple", "#512DA8"),
    secondary: brandColor("Cream", "#F3E9D2"),
    accent: brandColor("Forest Green", "#2E7D32"),
    alternate: brandColor("Lanna Gold", "#D4AF37"),
    supplemental: brandColor("Terracotta", "#B65A3C"),
  },
  "penang-straitsmen": {
    primary: brandColor("Heritage Brown", "#795548"),
    secondary: brandColor("Sand Gold", "#D6A84B"),
    accent: brandColor("Navy", "#172554"),
    alternate: brandColor("White", "#FFFFFF"),
    supplemental: brandColor("Peranakan Teal", "#008C8C"),
  },
} as const satisfies Readonly<Record<TeamId, TeamColorPalette>>;
