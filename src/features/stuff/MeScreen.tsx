import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege, getProfile} from '../../services/account';
import {getFavorites} from '../../services/favorites';
import {logOut} from '../../state/logOut';
import {formatPlate, getMyVehicle} from '../../services/vehicles';
import {setMode} from '../../state/mode';
import {openCar} from '../../state/offer';
import Avatar from '../../ui/Avatar';
import {Link} from '../../ui/Button';
import {Loading, Problem} from '../../ui/Message';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {money} from '../../utils/words';

const MeScreen = ({navigation}: ScreenProps<'Me'>) => {
  const {data, error, reload, retry} = useLoad(async () => {
    const [profile, college, car, places] = await Promise.all([
      getProfile(),
      getCollege(),
      getMyVehicle(),
      getFavorites(),
    ]);
    return {profile, college, car, places};
  });
  if (error) {
    return <Problem error={error} onRetry={retry} />;
  }
  if (!data) {
    return <Loading />;
  }
  const {profile, college, car, places} = data;
  const [firstName, ...others] = profile.fullName.split(' ');
  const initial = others.length ? `${others[others.length - 1][0]}.` : '';

  const stat = (color: string, value: string, label: string) => (
    <View style={[styles.stat, {backgroundColor: color}]}>
      <Title size={42} color={colors.lime} lines={1}>
        {value}
      </Title>
      <Txt size={13} color={textOn(color)}>
        {label}
      </Txt>
    </View>
  );
  const item = (title: string, text: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={styles.item}>
      <View style={styles.flex}>
        <Txt size={16} weight="semibold">
          {title}
        </Txt>
        <Txt size={13} color={colors.muted} numberOfLines={1}>
          {text}
        </Txt>
      </View>
      <Txt size={22} weight="bold">
        ›
      </Txt>
    </Pressable>
  );

  return (
    <Screen color={colors.pink} tab="Me" onRefresh={reload}>
      <View style={styles.photo}>
        <Avatar
          name={profile.fullName}
          size={172}
          ring={colors.orange}
          on={colors.pink}
        />
      </View>
      {/* Each on its own line, so a long name shrinks instead of breaking. */}
      <View style={styles.name}>
        <Title size={68} lines={1} minimumFontScale={0.3}>
          {firstName}
        </Title>
        {!!initial && <Title size={68}>{initial}</Title>}
      </View>
      <Txt size={15} weight="semibold" style={styles.rating}>
        {college.name}
        {profile.rating != null &&
          `  ·  ${Number(profile.rating).toFixed(1)} rating`}
      </Txt>
      <View style={styles.stats}>
        {stat(colors.ink, String(profile.ridesShared), 'rides shared')}
        {stat(colors.blue, money(profile.saved), 'saved by sharing')}
      </View>
      <View style={styles.list}>
        {item('My details', 'Phone, email, gender', () =>
          navigation.navigate('MyDetails'),
        )}
        {item(
          'My car',
          !car
            ? 'Add one to offer rides'
            : car.reviewStatus === 'APPROVED'
            ? `${car.carModel}, ${formatPlate(car.numberPlate)}`
            : car.reviewStatus === 'PENDING'
            ? 'Being checked'
            : 'Needs a fix',
          () => {
            if (car?.reviewStatus === 'APPROVED') {
              navigation.navigate('DriverHome');
            } else {
              openCar(navigation, car);
            }
          },
        )}
        {item(
          'Saved places',
          places.map(({label}) => label).join(', ') || 'Home, gym, metro',
          () => navigation.navigate('SavedPlaces'),
        )}
        {item('Help and reports', 'Tell your college admin', () =>
          navigation.navigate('ContactAdmin'),
        )}
        <Link
          label="Log out"
          size={16}
          color={colors.orange}
          align="flex-start"
          onPress={async () => {
            await logOut();
            setMode('riding');
            navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
          }}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  photo: {position: 'absolute', top: 56, right: -34},
  name: {marginTop: 62, marginLeft: 4, marginRight: 130, minHeight: 136},
  rating: {marginLeft: 4, marginTop: 8},
  stats: {flexDirection: 'row', gap: 14, marginTop: 22, marginBottom: 18},
  stat: {
    flex: 1,
    height: 104,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  list: {
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  item: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});

export default MeScreen;
