import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, {Path, Rect} from 'react-native-svg';

import {colors, fonts} from './theme';

// The ticket machine from LinkRide-documents/loading-concepts.html. It is drawn
// here rather than as a drawable so that it can show the booking.

// How long it takes to print and be stamped.
export const TICKET_MS = 4840;

const PAPER = '#F5F3EE';
// The concept is a loop. This stops before the ticket flies away.
const END = 0.88;
const TOP = 176;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// The paper comes out in short jerks, like a real printer.
const fed = (t: number) => {
  const feed = seg(t, 0.04, 0.56) * 6;
  return (Math.floor(feed) + ease(clamp((feed % 1) * 1.6))) / 6;
};
const shake = (t: number) =>
  Math.sin(seg(t, 0.64, 0.72) * Math.PI * 6) * 9 * (1 - seg(t, 0.64, 0.72));
const hit = (t: number) => seg(t, 0.6, 0.66);
const burst = (t: number) => seg(t, 0.65, END);

const TIMES = Array.from({length: 265}, (_, i) => (i / 264) * END);

const PAPER_SHAPE =
  `M0,0H280V330a22,22 0 0 0 0,44V492l${'-20,-12 -20,12 '.repeat(7)}` +
  'V374a22,22 0 0 0 0,-44Z';

const BARS = Array.from({length: 40}, (_, i) => 3 + ((i * 7) % 9)).reduce<
  {x: number; width: number}[]
>((bars, width) => {
  const last = bars[bars.length - 1];
  const x = last ? last.x + last.width + 4 : 35;
  return x < 245 ? [...bars, {x, width}] : bars;
}, []);

const CONFETTI = Array.from({length: 26}, (_, i) => ({
  angle: i * 2.4,
  far: 90 + ((i * 37) % 150),
  color: [colors.lime, colors.pink, colors.blue, PAPER][i % 4],
  turn: i * 40,
}));

// Words centred in a box, shrunk if a place has a long name.
const Words = ({
  top,
  size,
  left = 0,
  width = 280,
  color = colors.ink,
  font = fonts.display,
  style,
  children,
}: {
  top: number;
  size: number;
  left?: number;
  width?: number;
  color?: string;
  font?: string;
  style?: TextStyle;
  children: string;
}) => (
  <Text
    allowFontScaling={false}
    numberOfLines={1}
    adjustsFontSizeToFit
    style={[
      styles.words,
      {
        top,
        left,
        width,
        color,
        fontFamily: font,
        fontSize: size,
        lineHeight: Math.round(size * 1.25),
      },
      style,
    ]}>
    {children}
  </Text>
);

type Props = {
  from: string;
  to: string;
  time: string;
  seats: number;
  // Called when it has been stamped, or when it is tapped.
  onDone: () => void;
};

const Ticket = ({from, to, time, seats, onDone}: Props) => {
  const {width, height} = useWindowDimensions();
  const [clock] = useState(() => new Animated.Value(0));
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const animation = Animated.timing(clock, {
      toValue: END,
      duration: TICKET_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    animation.start();
    const timer = setTimeout(() => done.current(), TICKET_MS);
    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [clock]);

  // A value that follows the clock.
  const follow = (value: (t: number) => number) =>
    clock.interpolate({inputRange: TIMES, outputRange: TIMES.map(value)});
  const degrees = (value: (t: number) => number) =>
    clock.interpolate({
      inputRange: TIMES,
      outputRange: TIMES.map(t => `${value(t)}deg`),
    });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Skip the ticket"
      style={styles.fill}
      onPress={onDone}>
      {/* Drawn on the concept's 390 x 844 screen, then fitted to this one. */}
      <View
        style={[
          styles.canvas,
          {transform: [{scale: Math.min(width / 390, height / 844)}]},
        ]}>
        <Animated.View
          style={[styles.heading, {opacity: follow(t => (t < 0.62 ? 1 : 0))}]}>
          <Words top={0} width={390} size={30}>
            Printing your pass
          </Words>
        </Animated.View>
        <Animated.View
          style={[styles.heading, {opacity: follow(t => (t < 0.62 ? 0 : 1))}]}>
          <Words top={0} width={390} size={30}>
            You have a seat
          </Words>
        </Animated.View>

        <View style={styles.below}>
          <Animated.View
            style={[
              styles.ticket,
              {
                transform: [
                  {translateX: follow(shake)},
                  {translateY: follow(t => -500 * (1 - fed(t)))},
                ],
              },
            ]}>
            <Svg width={280} height={492}>
              <Path d={PAPER_SHAPE} fill={PAPER} />
              <Path
                d="M27,352H253"
                stroke={colors.ink}
                strokeWidth={3}
                strokeDasharray="3 10"
                strokeLinecap="round"
              />
              <Path
                d="M140,150v34m-11,-11l11,11 11,-11"
                fill="none"
                stroke={colors.blue}
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {BARS.map(bar => (
                <Rect
                  key={bar.x}
                  x={bar.x}
                  y={446}
                  width={bar.width}
                  height={26}
                  fill={colors.ink}
                />
              ))}
            </Svg>
            <Words
              top={46}
              size={15}
              color={colors.muted}
              font={fonts.regular}
              style={styles.spaced}>
              BOARDING PASS
            </Words>
            <Words top={84} left={20} width={240} size={52}>
              {from}
            </Words>
            <Words top={196} left={20} width={240} size={52}>
              {to}
            </Words>
            <Words
              top={382}
              left={27}
              width={80}
              size={12}
              color={colors.muted}
              font={fonts.regular}>
              TIME
            </Words>
            <Words top={400} left={17} width={100} size={28}>
              {time}
            </Words>
            <Words
              top={382}
              left={173}
              width={80}
              size={12}
              color={colors.muted}
              font={fonts.regular}>
              {seats === 1 ? 'SEAT' : 'SEATS'}
            </Words>
            <Words top={400} left={163} width={100} size={28}>
              {String(seats)}
            </Words>
            <Animated.View
              style={[
                styles.stamp,
                {
                  opacity: follow(t => clamp(hit(t) * 2)),
                  transform: [
                    {rotate: '-14deg'},
                    {scale: follow(t => 3.2 - 2.2 * ease(hit(t)))},
                  ],
                },
              ]}>
              <Words top={11} width={154} size={24}>
                SEAT SAVED
              </Words>
            </Animated.View>
          </Animated.View>
        </View>

        <View style={styles.machine} />
        <View style={styles.slot} />
        <View style={[styles.light, styles.off]} />
        <Animated.View
          style={[
            styles.light,
            styles.on,
            {
              opacity: follow(t => (t < 0.6 && Math.floor(t * 40) % 2 ? 0 : 1)),
            },
          ]}
        />

        {CONFETTI.map(({angle, far, color, turn}, i) => {
          const reach = (t: number) => far * ease(Math.min(1, burst(t) * 1.6));
          return (
            <Animated.View
              key={i}
              style={[
                styles.confetti,
                {
                  backgroundColor: color,
                  opacity: follow(t =>
                    burst(t) > 0 && burst(t) < 1
                      ? 1 - seg(burst(t), 0.7, 1)
                      : 0,
                  ),
                  transform: [
                    {translateX: follow(t => Math.cos(angle) * reach(t))},
                    {
                      translateY: follow(
                        t =>
                          Math.sin(angle) * reach(t) +
                          burst(t) * burst(t) * 220,
                      ),
                    },
                    {rotate: degrees(t => turn + burst(t) * 500)},
                  ],
                },
              ]}
            />
          );
        })}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  canvas: {width: 390, height: 844},
  words: {
    position: 'absolute',
    textAlign: 'center',
    includeFontPadding: false,
  },
  spaced: {letterSpacing: 2},
  heading: {position: 'absolute', top: 72, width: 390, height: 40},
  // The paper only shows once it is out of the slot.
  below: {
    position: 'absolute',
    top: TOP,
    width: 390,
    height: 844 - TOP,
    overflow: 'hidden',
  },
  ticket: {position: 'absolute', left: 55, width: 280, height: 492},
  stamp: {
    position: 'absolute',
    left: 111,
    top: 265,
    width: 164,
    height: 60,
    borderRadius: 12,
    borderWidth: 5,
    borderColor: colors.ink,
    backgroundColor: colors.lime,
  },
  machine: {
    position: 'absolute',
    left: 30,
    top: 140,
    width: 330,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.ink,
  },
  slot: {
    position: 'absolute',
    left: 50,
    top: 170,
    width: 290,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#000000',
  },
  light: {
    position: 'absolute',
    left: 326,
    top: 154,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  off: {backgroundColor: '#4A463F'},
  on: {backgroundColor: colors.lime},
  confetti: {
    position: 'absolute',
    left: 248,
    top: 471,
    width: 11,
    height: 17,
    borderRadius: 3,
  },
});

export default Ticket;
