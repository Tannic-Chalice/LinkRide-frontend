import React, {useEffect, useState} from 'react';
import {View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {ApiError} from '../../services/api';
import {formatPlate, getMyVehicle, saveVehicle} from '../../services/vehicles';
import {Button} from '../../ui/Button';
import CarPicker from '../../ui/CarPicker';
import CarPicture from '../../ui/CarPicture';
import {Field, Stack, ToggleRow} from '../../ui/Fields';
import Message from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';

// Makes that are more than one word long.
const LONG_MAKES = /^(maruti suzuki|land rover|force motors|aston martin)\s+/i;

// "Maruti Suzuki Dzire" is made by Maruti Suzuki and is a Dzire.
const splitCar = (text: string) => {
  const words = text.trim().replace(/\s+/g, ' ');
  const make = words.match(LONG_MAKES)?.[1] ?? words.split(' ')[0];
  return {carMake: make, carModel: words.slice(make.length).trim()};
};

// The approved car, as the college admin saw it.
export const MyCarScreen = ({route}: ScreenProps<'MyCar'>) => {
  const {car} = route.params;
  const rows = [
    ['Number plate', formatPlate(car.numberPlate)],
    ['Colour', car.colour || 'Not given'],
    ['Seats for riders', String(car.noOfSeats)],
    ['AC', car.hasAc ? 'Yes' : 'No'],
    ['Status', 'Approved'],
  ];
  return (
    <Screen color={colors.orange} back>
      <Title size={48} style={{marginBottom: 12}}>
        {`${car.carMake}\n${car.carModel}`}
      </Title>
      <CarPicture url={car.assetUrl} />
      <View
        style={{
          marginTop: 20,
          borderRadius: 32,
          paddingHorizontal: 24,
          paddingVertical: 8,
          backgroundColor: colors.white,
        }}>
        {rows.map(([label, value]) => (
          <View
            key={label}
            style={{
              minHeight: 58,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}>
            <Txt color={colors.muted}>{label}</Txt>
            <Txt size={16} weight="semibold">
              {value}
            </Txt>
          </View>
        ))}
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
