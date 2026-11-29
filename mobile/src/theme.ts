// Fifty-Two design tokens. Colours come from the shop itself (see ../CLAUDE.md §4):
// espresso from the fascia, copper from the lettering and ceiling, kraft from the cup.
import { Platform } from 'react-native';

export const color = {
  bg: '#FFFFFF',
  bg2: '#F6F3EF', // soft sections, search field, web surround
  ink: '#1D1613', // main text
  ink2: '#5B524C', // secondary text, 7.6:1 on white
  ink3: '#766C65', // meta text, 5:1 on white
  line: '#ECE5DE',
  espresso: '#24170F', // dark hero and story
  espresso2: '#3B281C',
  night: '#110C09', // story background
  copper: '#A4572B', // primary action; white text on it is 5.3:1
  copperDark: '#8A4620',
  copperHi: '#E7A97A', // copper on dark backgrounds
  tint: '#F7EDE4', // illustration tiles, chips
  kraft: '#D4BCA1',
  green: '#1C7436', // V / VE and "Open now"
  greenBg: '#E6F2E8',
  closed: '#9A3B26',
  closedBg: '#F4ECEA',
  cream: '#F4EADD', // text on the story's dark ground
  creamDim: '#C9B8A6',
} as const;

export const radius = { xl: 28, lg: 22, md: 16, sm: 12 } as const;

/** 4-pt spacing scale; `gutter` is the screen edge. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, gutter: 20 } as const;

/** Poppins is loaded per weight, so each weight is its own family name. */
export const font = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

/** A modular type scale (ratio ≈ 1.2) anchored on 15 px body text. */
export const type = {
  display: { fontFamily: font.bold, fontSize: 28, lineHeight: 33, letterSpacing: -0.4 },
  title: { fontFamily: font.bold, fontSize: 23, lineHeight: 28, letterSpacing: -0.3 },
  heading: { fontFamily: font.semibold, fontSize: 19, lineHeight: 24, letterSpacing: -0.2 },
  item: { fontFamily: font.semibold, fontSize: 16, lineHeight: 21 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 19 },
  label: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18 },
  meta: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
} as const;

export const shadow = Platform.select({
  web: { boxShadow: '0 10px 30px rgba(36,23,15,.08), 0 2px 6px rgba(36,23,15,.05)' },
  default: { shadowColor: '#24170F', shadowOpacity: 0.09, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
}) as object;

/** The app is a phone layout; on wide web screens it sits in a centred column. */
export const MAX_WIDTH = 480;
