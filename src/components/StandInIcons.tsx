// STAND-INS: simple versions of icons whose Figma files are not exported yet.
// Replace each one with the SVG from the design when it is available.
import React from 'react';
import Svg, {Circle, Path, Rect} from 'react-native-svg';

import {colors} from '../theme';

const PATHS = {
  phone:
    'M6.6 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3.5l-4.5-1.5-2 2a14 14 0 0 1-6.5-6.5l2-2z',
  filter: 'M4 7h16M7 12h10M10 17h4',
  chevronDown: 'M5 9l7 6 7-6',
  chevronRight: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  cross: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  share: 'M4 17c1-6 5-8 10-8V5l6 6-6 6v-4c-4 0-7 1-10 4z',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  list: 'M9 6h12M9 12h9M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  download: 'M9 3h6v9h4l-7 7-7-7h4zM4 22h16',
  moneyIn: 'M3 10h18v10H3zM12 2v6M9 5.5l3 2.5 3-2.5M12 15h.01',
  moneyOut: 'M3 10h18v10H3zM12 8V2M9 4.5L12 2l3 2.5M12 15h.01',
  receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',
  message: 'M4 4h16v12H11l-5 5v-5H4zM8 8h8M8 12h5',
  torch: 'M7 3h10v4l-2 3v11H9V10L7 7zM7 6h10M12 13v2',
  image: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01',
  arrowLeft: 'M20 12H4M10 6l-6 6 6 6',
  backspace: 'M8 5h13v14H8l-6-7zM12 9l5 6M17 9l-5 6',
  video: 'M3 7h12v10H3zM15 11l6-4v10l-6-4',
  clip: 'M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L14 7.5',
  mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  send: 'M4 12l16-8-6 16-3-6z',
  star: 'M12 3l2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
  pin: 'M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11M12 10h.01',
  area: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4',
  target:
    'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 2v4M12 18v4M2 12h4M18 12h4M12 12h.01',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5',
  done: 'M20 11a8 8 0 1 1-5-6.5M8.5 11.5L12 14l8-9',
};

type Props = {
  name: keyof typeof PATHS;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function StandInIcon({
  name,
  size = 24,
  color = colors.primary,
  filled = false,
}: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={PATHS[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const FINDERS = [
  [22, 22],
  [94, 22],
  [22, 94],
];
const DOTS = [
  [84, 84],
  [108, 84],
  [96, 96],
  [84, 108],
  [120, 108],
  [108, 120],
  [84, 128],
  [126, 128],
];

export function QrArtwork() {
  return (
    <Svg width={160} height={160} viewBox="0 0 160 160" fill="none">
      <Path
        d="M4 36V12a8 8 0 0 1 8-8h24M124 4h24a8 8 0 0 1 8 8v24M156 124v24a8 8 0 0 1-8 8h-24M36 156H12a8 8 0 0 1-8-8v-24"
        stroke={colors.textBody}
        strokeWidth={8}
        strokeLinecap="round"
      />
      {FINDERS.map(([x, y]) => (
        <React.Fragment key={`${x}-${y}`}>
          <Rect
            x={x + 4}
            y={y + 4}
            width={36}
            height={36}
            stroke={colors.primary}
            strokeWidth={8}
          />
          <Circle cx={x + 22} cy={y + 22} r={6} fill={colors.primary} />
        </React.Fragment>
      ))}
      {DOTS.map(([x, y]) => (
        <Rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={12}
          height={12}
          fill={colors.primary}
        />
      ))}
      <Path
        d="M2 80h156"
        stroke={colors.textBody}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </Svg>
  );
}
