import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {ApiError} from '../../services/api';
import {rateBooking} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import Bounce from '../../ui/Bounce';
import {Button, Link} from '../../ui/Button';
import {TagChip} from '../../ui/Fields';
import Icon from '../../ui/Icon';
import Screen, {useAction} from '../../ui/Screen';
import {Title} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {first, plural} from '../../utils/words';

const DRIVER_TAGS = [
  'On time',
  'Safe driving',
  'Friendly',
  'Clean car',
  'Good music',
];
const RIDER_TAGS = ['On time', 'Polite', 'Ready at pickup'];

// The rider rates the driver, and the driver rates each rider in turn.
const RateScreen = ({navigation, route}: ScreenProps<'Rate'>) => {
  const {bookingId, name, userId, rider, next = []} = route.params;
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const {toast, show, busy, run} = useAction();

  const done = () => {
    const [person, ...rest] = next;
    if (person) {
      navigation.replace('Rate', {...person, rider, next: rest});
    } else if (rider) {
      navigation.navigate('DriverHome');
    } else {
      navigation.popToTop();
    }
  };
  const send = () =>
    stars
      ? run(
          async () => {
            await rateBooking(bookingId, stars, tags);
            done();
          },
          error => {
            // Rated before, so there is nothing left to do here.
            if (
              error instanceof ApiError &&
              error.status === 409 &&
              /already/i.test(error.message)
            ) {
              done();
              return true;
            }
          },
        )
      : show('Tap a star first.');

  return (
    <Screen
      color={rider ? colors.pink : colors.lime}
      toast={toast}
      right={<Link label="Skip" align="flex-end" onPress={done} />}
      footer={
        <>
          <Button label="Send rating" busy={busy} onPress={send} />
          <Link
            label="Something went wrong?  Report it"
            onPress={() => navigation.navigate('Report', {bookingId})}
          />
        </>
      }>
      <Title size={60}>{`How was\n${first(name)}?`}</Title>
      <View style={styles.person}>
        <Bounce when={stars === 5} from={1.12}>
          <Avatar
            name={name}
            userId={userId}
            size={180}
            ring={colors.ink}
            on={rider ? colors.pink : colors.lime}
          />
        </Bounce>
      </View>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map(value => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityLabel={plural(value, 'star')}
            accessibilityState={{selected: value === stars}}
            onPress={() => setStars(value)}>
            <Bounce when={value <= stars} from={0.4} delay={(value - 1) * 60}>
              <Icon name={value <= stars ? 'star' : 'starOutline'} />
            </Bounce>
          </Pressable>
        ))}
      </View>
      <View style={styles.tags}>
        {(rider ? RIDER_TAGS : DRIVER_TAGS).map(tag => {
          const selected = tags.includes(tag);
          return (
            <TagChip
              key={tag}
              label={tag}
              selected={selected}
              onPress={() =>
                setTags(
                  selected ? tags.filter(item => item !== tag) : [...tags, tag],
                )
              }
            />
          );
        })}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  person: {alignItems: 'center', marginVertical: 28},
  stars: {flexDirection: 'row', justifyContent: 'space-between'},
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 28,
  },
});

export default RateScreen;
