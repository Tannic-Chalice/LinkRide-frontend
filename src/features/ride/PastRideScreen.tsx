import React from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getBooking} from '../../services/rides';
import Avatar from '../../ui/Avatar';
import {Button, Link} from '../../ui/Button';
import Icon from '../../ui/Icon';
import {Loading, Problem} from '../../ui/Message';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {clock, first, longDate, money, plural} from '../../utils/words';

// A finished ride: where it went, what it cost and the rating you gave.
const PastRideScreen = ({navigation, route}: ScreenProps<'PastRide'>) => {
  const {bookingId} = route.params;
  const {data, error, retry} = useLoad(() => getBooking(bookingId));
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  const {ride, myRating} = data;
  const name = ride.driverName;
  return (
    <Screen
      color={colors.lime}
      back
      footer={
        <>
          {!myRating && (
            <Button
              label={`Rate ${first(name)}`}
              onPress={() =>
                navigation.navigate('Rate', {
                  bookingId,
                  name,
                  userId: ride.driverId,
                })
              }
            />
          )}
          <Link
            label="Something went wrong?  Report it"
            onPress={() => navigation.navigate('Report', {bookingId})}
          />
        </>
      }>
      <Title size={56}>{longDate(data.pickupTime)}</Title>
      <View style={styles.card}>
        <Txt size={15} weight="semibold">
          {clock(data.pickupTime)}, {data.pickupLabel ?? ride.pickupName}
        </Txt>
        <Txt size={15} weight="semibold">
          to {data.dropLabel ?? ride.destinationName}
        </Txt>
        <Title size={56}>{money(data.fareEstimate)}</Title>
      </View>
      <View style={[styles.card, styles.middle]}>
        <Avatar name={name} userId={ride.driverId} size={96} />
        <Title size={26} weight="displayBold" center>
          {name}
        </Title>
        {!!ride.driverRating && (
          <Txt size={13} color={colors.muted}>
            {ride.driverRating.toFixed(1)} average from riders
          </Txt>
        )}
        {myRating ? (
          <>
            <Txt size={14} weight="semibold">
              You gave {plural(myRating.stars, 'star')}
            </Txt>
            <View style={styles.row}>
              {[1, 2, 3, 4, 5].map(value => (
                <Icon
                  key={value}
                  name={value <= myRating.stars ? 'star' : 'starOutline'}
                />
              ))}
            </View>
            {myRating.tags.length > 0 && (
              <Txt size={13} color={colors.muted} center>
                {myRating.tags.join(' · ')}
              </Txt>
            )}
          </>
        ) : (
          <Txt size={14}>You have not rated this ride yet.</Txt>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    borderRadius: 36,
    padding: 24,
    gap: 8,
    backgroundColor: colors.white,
  },
  middle: {alignItems: 'center'},
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
});

export default PastRideScreen;
