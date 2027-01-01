import React, {ReactNode, useEffect, useState} from 'react';
import {Animated, StyleSheet, View} from 'react-native';

import {ApiError} from '../services/api';
import ActionIcon from './actions';
import Avatar from './Avatar';
import Burst from './Burst';
import {Button, Link} from './Button';
import {Pop, Rise} from './Enter';
import Icon, {IconName} from './Icon';
import Screen from './Screen';
import {Title, Txt} from './Text';
import {colors, textOn} from './theme';

type Action = {label: string; onPress: () => void; color?: string};

type Props = {
  color: string;
  icon?: IconName;
  // The circle behind the icon, and the icon itself.
  circle?: string;
  iconColor?: string;
  // Shows a person instead of an icon.
  person?: string;
  // Whose photo to show for them.
  personId?: string;
  // False keeps the icon still, such as when asking before deleting.
  action?: boolean;
  // Repeats the icon's action, for screens that are still waiting.
  loop?: boolean;
  title: string;
  titleSize?: number;
  titleColor?: string;
  body?: string;
  children?: ReactNode;
  primary?: Action;
  secondary?: Action;
  link?: Action;
  back?: boolean | (() => void);
  busy?: boolean;
  toast?: string;
};

// The one-message screens: a circle, a big line, a sentence and what to do next.
const Message = ({
  color,
  icon,
  circle = colors.ink,
  iconColor = color,
  person,
  personId,
  action = true,
  loop,
  title,
  titleSize = 52,
  titleColor = textOn(color),
  body,
  children,
  primary,
  secondary,
  link,
  back,
  busy,
  toast,
}: Props) => {
  const text = textOn(color);
  const primaryColor =
    primary?.color ??
    (color === colors.blue
      ? colors.lime
      : color === colors.ink
      ? colors.white
      : colors.ink);
  return (
    <Screen
      color={color}
      back={back}
      toast={toast}
      footer={
        <>
          {primary && (
            <Button
              label={primary.label}
              onPress={primary.onPress}
              color={primaryColor}
              busy={busy}
            />
          )}
          {secondary && (
            <Button
              label={secondary.label}
              onPress={secondary.onPress}
              color={secondary.color ?? colors.white}
            />
          )}
          <View style={styles.link}>
            {link && (
              <Link
                label={link.label}
                onPress={link.onPress}
                color={link.color ?? text}
              />
            )}
          </View>
        </>
      }>
      <View style={[styles.body, back ? styles.withBack : styles.alone]}>
        {(person || icon) && (
          <View>
            {action && icon === 'checkBig' && <Burst />}
            <Pop>
              {person ? (
                <Avatar name={person} userId={personId} size={120} />
              ) : (
                <View style={[styles.circle, {backgroundColor: circle}]}>
                  {action ? (
                    <ActionIcon name={icon!} color={iconColor} loop={loop} />
                  ) : (
                    <Icon name={icon!} color={iconColor} />
                  )}
                </View>
              )}
            </Pop>
          </View>
        )}
        <Rise delay={380}>
          <Title
            size={titleSize}
            color={titleColor}
            center
            style={styles.title}>
            {title}
          </Title>
        </Rise>
        {!!body && (
          <Rise delay={480}>
            <Txt size={15} color={text} center style={styles.text}>
              {body}
            </Txt>
          </Rise>
        )}
        {children}
      </View>
    </Screen>
  );
};

// What to show instead of a screen that could not load.
export const Problem = ({
  error,
  onRetry,
  back,
}: {
  error: Error;
  onRetry: () => void;
  back?: boolean;
}) =>
  error instanceof ApiError && error.offline ? (
    <Message
      color={colors.ink}
      icon="wifiBig"
      circle={colors.orange}
      title={'You’re\noffline'}
      body="Check your connection. Your booked rides are still saved."
      primary={{label: 'Try again', onPress: onRetry}}
      back={back}
    />
  ) : (
    <Message
      color={colors.pink}
      icon="warnBig"
      title="That broke"
      body={
        error instanceof ApiError && error.status < 500
          ? error.message
          : 'It is not you. Give it another go.'
      }
      primary={{label: 'Try again', onPress: onRetry}}
      back={back}
    />
  );

// Each dot hops a beat after the one before it.
const Dot = ({color, index}: {color: string; index: number}) => {
  const [hop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const move = (toValue: number) =>
      Animated.timing(hop, {toValue, duration: 260, useNativeDriver: true});
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(index * 140),
        move(-18),
        move(0),
        Animated.delay((2 - index) * 140 + 240),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hop, index]);
  return (
    <Animated.View
      style={[
        styles.dot,
        {backgroundColor: color, transform: [{translateY: hop}]},
      ]}
    />
  );
};

export const Loading = ({title = 'One\nmoment'}: {title?: string}) => (
  <Screen color={colors.blue}>
    <View style={styles.loading}>
      <View style={styles.dots}>
        {[colors.lime, colors.pink, colors.orange].map((dot, index) => (
          <Dot key={dot} color={dot} index={index} />
        ))}
      </View>
      <Title color={colors.white} center style={styles.title}>
        {title}
      </Title>
      <View style={styles.skeletons}>
        {[0.16, 0.13, 0.1].map(opacity => (
          <View
            key={opacity}
            style={[
              styles.skeleton,
              {backgroundColor: `rgba(255, 255, 255, ${opacity})`},
            ]}
          />
        ))}
      </View>
    </View>
  </Screen>
);

const styles = StyleSheet.create({
  body: {alignItems: 'center'},
  withBack: {paddingTop: 30},
  alone: {paddingTop: 102},
  circle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {marginTop: 48},
  text: {marginTop: 24, maxWidth: 300},
  link: {minHeight: 36},
  loading: {flex: 1, paddingTop: 230},
  dots: {flexDirection: 'row', justifyContent: 'center', gap: 12},
  dot: {width: 32, height: 32, borderRadius: 16},
  skeletons: {marginTop: 56, gap: 12},
  skeleton: {height: 76, borderRadius: 28},
});

export default Message;
