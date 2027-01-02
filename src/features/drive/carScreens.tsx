import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {ApiError} from '../../services/api';
import {formatPlate, getMyVehicle, saveVehicle} from '../../services/vehicles';
import {openOfferRide} from '../../state/offer';
import {Button} from '../../ui/Button';
import CarPicker from '../../ui/CarPicker';
import CarPicture from '../../ui/CarPicture';
import {Field, Stack, ToggleRow} from '../../ui/Fields';
import Message from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, textOn} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';

// Makes that are more than one word long.
const LONG_MAKES = /^(maruti suzuki|land rover|force motors|aston martin)\s+/i;

// "Maruti Suzuki Dzire" is made by Maruti Suzuki and is a Dzire.
const splitCar = (text: string) => {
  const words = text.trim().replace(/\s+/g, ' ');
  const make = words.match(LONG_MAKES)?.[1] ?? words.split(' ')[0];
  return {carMake: make, carModel: words.slice(make.length).trim()};
};

// The approved car, shown off.
export const MyCarScreen = ({navigation, route}: ScreenProps<'MyCar'>) => {
  const {car} = route.params;
  const fact = (color: string, value: string, label: string) => (
    <View style={[styles.fact, {backgroundColor: color}]}>
      <Title size={30} color={textOn(color)} lines={1} minimumFontScale={0.4}>
        {value}
      </Title>
      <Txt size={13} color={textOn(color)}>
        {label}
      </Txt>
    </View>
  );
  return (
    <Screen
      color={colors.orange}
      back
      footer={
        <Button
          label="Offer a ride"
          onPress={() => openOfferRide(navigation)}
        />
      }>
      <Txt size={16} weight="semibold" style={styles.make}>
        {car.carMake}
      </Txt>
      <Title
        size={72}
        lines={1}
        minimumFontScale={0.4}
        // The usual tight line cuts the dots off an "i" at this size.
        style={styles.model}>
        {car.carModel}
      </Title>
      <View style={styles.stage}>
        <View style={styles.floor} />
        <CarPicture url={car.assetUrl} width="100%" height={230} bare />
      </View>
      <View
        accessible
        accessibilityLabel={`Number plate ${formatPlate(car.numberPlate)}`}
        style={styles.plate}>
        <View style={styles.country}>
          <Txt size={11} weight="bold" color={colors.white}>
            IND
          </Txt>
        </View>
        <Title size={30} lines={1} minimumFontScale={0.5} style={styles.number}>
          {formatPlate(car.numberPlate)}
        </Title>
      </View>
      <View style={styles.facts}>
        {fact(colors.ink, String(car.noOfSeats), 'Seats for riders')}
        {fact(colors.blue, car.hasAc ? 'Yes' : 'No', 'AC')}
        {fact(colors.white, car.colour || '—', 'Colour')}
      </View>
      <View style={styles.approved}>
        <View style={styles.tick} />
        <Txt size={13} weight="semibold">
          Approved by your college
        </Txt>
      </View>
    </Screen>
  );
};

// Adds a car, or fixes a rejected one.
export const AddCarScreen = ({navigation, route}: ScreenProps<'AddCar'>) => {
  const car = route.params?.car;
  const [numberPlate, setNumberPlate] = useState(
    car ? formatPlate(car.numberPlate) : '',
  );
  const [model, setModel] = useState(
    car ? `${car.carMake} ${car.carModel}` : '',
  );
  const [colour, setColour] = useState(car?.colour ?? '');
  const [seats, setSeats] = useState(String(car?.noOfSeats ?? 3));
  const [hasAc, setHasAc] = useState(car?.hasAc ?? true);
  const {toast, show, busy, run} = useAction();

  const submit = () => {
    const {carMake, carModel} = splitCar(model);
    if (!numberPlate.trim() || !carModel || !colour.trim()) {
      return show(
        model.trim() && !carModel
          ? 'Enter the make and the model, such as Hyundai i20.'
          : 'Fill in every field.',
      );
    }
    if (!Number(seats)) {
      return show('How many seats can riders use?');
    }
    run(
      async () => {
        await saveVehicle(
          {
            numberPlate: numberPlate.replace(/\s/g, '').toUpperCase(),
            carMake,
            carModel,
            colour: colour.trim(),
            noOfSeats: Number(seats),
            hasAc,
          },
          car?.carId,
        );
        navigation.replace('CarInReview');
      },
      error => {
        if (error instanceof ApiError && error.status === 409) {
          show('That number plate is already registered.');
          return true;
        }
      },
    );
  };

  return (
    <Screen
      color={colors.orange}
      back
      toast={toast}
      footer={
        <Button label="Send for approval" busy={busy} onPress={submit} />
      }>
      <Title size={64} style={{marginBottom: 32}}>
        {'Add your\ncar'}
      </Title>
      <Stack>
        <Field
          label="Number plate"
          placeholder="KA 04 BS 1234"
          value={numberPlate}
          onChangeText={setNumberPlate}
          autoCapitalize="characters"
          maxLength={15}
        />
        <CarPicker value={model} onChange={setModel} />
        <Field
          label="Colour"
          placeholder="White"
          value={colour}
          onChangeText={setColour}
          autoCapitalize="words"
          maxLength={30}
        />
        <Field
          label="Seats for riders"
          value={seats}
          onChangeText={setSeats}
          keyboardType="number-pad"
          maxLength={1}
        />
        <ToggleRow
          grey={false}
          label="Car has AC"
          value={hasAc}
          onChange={setHasAc}
        />
      </Stack>
    </Screen>
  );
};

export const CarInReviewScreen = ({navigation}: ScreenProps<'CarInReview'>) => {
  const {data: car} = useLoad(getMyVehicle, 15000);
  useEffect(() => {
    if (car?.reviewStatus === 'APPROVED') {
      navigation.replace('DriverHome');
    } else if (car?.reviewStatus === 'REJECTED') {
      navigation.replace('CarRejected', {car});
    }
  }, [car, navigation]);
  return (
    <Message
      color={colors.lime}
      icon="clockBig"
      loop
      title={'Being\nchecked'}
      body={`Your college admin is looking at ${
        car ? formatPlate(car.numberPlate) : 'your car'
      }. We will tell you when it is approved.`}
      back
    />
  );
};

export const CarRejectedScreen = ({
  navigation,
  route,
}: ScreenProps<'CarRejected'>) => {
  const {car} = route.params;
  return (
    <Message
      color={colors.pink}
      icon="xBig"
      title="Not yet"
      titleSize={64}
      back
      primary={{
        label: 'Fix and send again',
        onPress: () => navigation.replace('AddCar', {car}),
      }}>
      <View
        style={{
          alignSelf: 'stretch',
          marginTop: 28,
          borderRadius: 28,
          padding: 24,
          gap: 6,
          backgroundColor: colors.white,
        }}>
        <Txt size={13} color={colors.muted}>
          Your admin wrote
        </Txt>
        <Txt size={16} weight="semibold">
          {car.rejectionReason || 'Please check the details of your car.'}
        </Txt>
      </View>
    </Message>
  );
};

const styles = StyleSheet.create({
  model: {lineHeight: 88, marginBottom: -16},
  make: {marginTop: 18, marginLeft: 4},
  stage: {marginHorizontal: -8, marginTop: 8, minHeight: 40},
  // A soft patch under the wheels, so the car does not float.
  floor: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 12,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(20, 18, 15, 0.14)',
  },
  plate: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: colors.ink,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  country: {
    justifyContent: 'flex-end',
    paddingHorizontal: 7,
    paddingBottom: 8,
    backgroundColor: colors.blue,
  },
  number: {flexShrink: 1, paddingHorizontal: 16, paddingVertical: 8},
  facts: {flexDirection: 'row', gap: 10, marginTop: 24},
  fact: {
    flex: 1,
    height: 104,
    borderRadius: 28,
    paddingHorizontal: 14,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  approved: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    marginBottom: 8,
  },
  tick: {width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ink},
});
