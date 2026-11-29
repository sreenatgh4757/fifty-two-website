import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Line icons from the website (24×24, 1.8 stroke), so the app and site share one icon language.
const ICONS = {
  home: <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  menu: (<><Path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" /><Path d="M17 9.5h1.5a2.5 2.5 0 0 1 0 5H17" /><Path d="M8 2.5c-.8 1 .8 2-.1 3M12 2.5c-.8 1 .8 2-.1 3" /></>),
  bag: (<><Path d="M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" /><Path d="M9 8V6a3 3 0 0 1 6 0v2" /></>),
  story: (<><Circle cx={12} cy={12} r={9} /><Path d="M10 8.5v7l6-3.5z" /></>),
  pin: (<><Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><Circle cx={12} cy={9.5} r={2.5} /></>),
  search: (<><Circle cx={11} cy={11} r={7} /><Path d="m20 20-4-4" /></>),
  plus: <Path d="M12 5v14M5 12h14" />,
  minus: <Path d="M5 12h14" />,
  x: <Path d="M6 6l12 12M18 6 6 18" />,
  chev: <Path d="M9 5l7 7-7 7" />,
  phone: <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" />,
  nav: <Path d="M3 11 21 3l-8 18-2-8z" />,
  copy: (<><Rect x={9} y={9} width={11} height={11} rx={2} /><Path d="M5 15V5a1 1 0 0 1 1-1h10" /></>),
  check: <Path d="M5 12.5l4.5 4.5L19 7" />,
  info: (<><Circle cx={12} cy={12} r={9} /><Path d="M12 11v6M12 7.5v.5" /></>),
  sun: (<><Circle cx={12} cy={12} r={4} /><Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  takeaway: (<><Path d="M6 8h12l-1.2 12a1 1 0 0 1-1 .9H8.2a1 1 0 0 1-1-.9z" /><Path d="M5 5h14v3H5zM9 13h6" /></>),
  leaf: (<><Path d="M5 19c0-9 5-14 15-15 0 10-5 15-14 15" /><Path d="M5 19c3-4 6-7 10-9" /></>),
  wifi: (<><Path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0" /><Circle cx={12} cy={19} r={1} /></>),
  glass: <Path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8" />,
  terrace: <Path d="M3 9 12 4l9 5M5 9v11M19 9v11M9 20v-5h6v5" />,
  play: <Path d="M7 4v16l13-8z" />,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = '#1D1613', stroke = 1.8, fill = 'none' }: { name: IconName; size?: number; color?: string; stroke?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </Svg>
  );
}

/** The "52" mark: a circle with a handwritten 52, redrawn from the neon sign on the terrace. */
export function Mark52({ size = 34, color = '#A4572B', stroke = 5 }: { size?: number; color?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <Circle cx={60} cy={60} r={50} />
      <Path d="M59 33 41 34l-4 22c9-7 26-6 26 8 0 14-17 18-28 9M67 47c2-10 20-13 21-1 1 11-13 21-23 34l28-2" />
    </Svg>
  );
}
