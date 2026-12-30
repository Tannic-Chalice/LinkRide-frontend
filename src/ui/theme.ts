import {Dimensions} from 'react-native';

export const colors = {
  blue: '#2431F5',
  lime: '#D6FF3D',
  orange: '#FF5B22',
  pink: '#FF86C8',
  ink: '#14120F',
  white: '#FFFFFF',
  muted: '#605C55',
  field: '#F3F2EE',
  line: '#E8E6E1',
  off: '#C9C6BF',
  green: '#127A3B',
};

export const fonts = {
  display: 'BricolageGrotesque-ExtraBold',
  displayBold: 'BricolageGrotesque-Bold',
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

// The design is drawn on a 390 x 844 screen. Large type shrinks on narrower
// phones so that it still fits.
export const scale = Math.min(1, Dimensions.get('window').width / 390);

// The colours that lists cycle through.
export const CARD_COLORS = [
  colors.blue,
  colors.orange,
  colors.pink,
  colors.lime,
];

// The text colour that reads well on a background.
export const textOn = (background: string) =>
  background === colors.blue || background === colors.ink
    ? colors.white
    : colors.ink;
