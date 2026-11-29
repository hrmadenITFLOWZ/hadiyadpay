import {
  Architects_Daughter,
  Chewy,
  Dancing_Script,
  Delicious_Handrawn,
  Fuzzy_Bubbles,
  Gloria_Hallelujah,
  Grandstander,
  Handlee,
  Kalam,
  La_Belle_Aurore,
  Life_Savers,
  Nanum_Brush_Script,
  Nothing_You_Could_Do,
  Poppins,
  Reenie_Beanie,
  Square_Peg,
  Swanky_and_Moo_Moo,
} from "next/font/google";

export const fuzzyBubbles = Fuzzy_Bubbles({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-fuzzy-bubbles",
  display: "swap",
});

export const lifeSavers = Life_Savers({
  weight: ["400", "700", "800"],
  subsets: ["latin"],
  variable: "--font-life-savers",
  display: "swap",
});

export const poppins = Poppins({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing-script",
  display: "swap",
});

export const architectsDaughter = Architects_Daughter({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-architects-daughter",
  display: "swap",
});

export const reenieBeanie = Reenie_Beanie({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-reenie-beanie",
  display: "swap",
});

export const grandstander = Grandstander({
  subsets: ["latin"],
  variable: "--font-grandstander",
  display: "swap",
});

export const deliciousHandrawn = Delicious_Handrawn({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-delicious-handrawn",
  display: "swap",
});

export const chewy = Chewy({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-chewy",
  display: "swap",
});

export const gloriaHallelujah = Gloria_Hallelujah({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gloria-hallelujah",
  display: "swap",
});

export const handlee = Handlee({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-handlee",
  display: "swap",
});

export const kalam = Kalam({
  weight: ["300", "400", "700"],
  subsets: ["latin"],
  variable: "--font-kalam",
  display: "swap",
});

export const laBelleAurore = La_Belle_Aurore({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-la-belle-aurore",
  display: "swap",
});

export const nanumBrushScript = Nanum_Brush_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-nanum-brush-script",
  display: "swap",
});

export const nothingYouCouldDo = Nothing_You_Could_Do({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-nothing-you-could-do",
  display: "swap",
});

export const squarePeg = Square_Peg({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-square-peg",
  display: "swap",
});

export const swankyAndMooMoo = Swanky_and_Moo_Moo({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-swanky-and-moo-moo",
  display: "swap",
});

export const editorFontVariables = [
  fuzzyBubbles.variable,
  lifeSavers.variable,
  poppins.variable,
  dancingScript.variable,
  architectsDaughter.variable,
  reenieBeanie.variable,
  grandstander.variable,
  deliciousHandrawn.variable,
  chewy.variable,
  gloriaHallelujah.variable,
  handlee.variable,
  kalam.variable,
  laBelleAurore.variable,
  nanumBrushScript.variable,
  nothingYouCouldDo.variable,
  squarePeg.variable,
  swankyAndMooMoo.variable,
].join(" ");
