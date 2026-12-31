import React, {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, View} from 'react-native';

import {Field} from './Fields';
import {Txt} from './Text';
import {colors} from './theme';

// Common cars here. The picture for one is looked up in the S3 bucket
// car-imagery-linkride as {make}/{make}+{model}.png, so spell them that way.
const CARS = [
  'Honda Amaze',
  'Honda City',
  'Honda Civic',
  'Hyundai Creta',
  'Hyundai Grand i10',
  'Hyundai Verna',
  'Hyundai i20',
  'Hyundai Venue',
  'Kia Seltos',
  'Kia Sonet',
  'Mahindra Scorpio',
  'Mahindra Thar',
  'Mahindra XUV700',
  'Maruti Suzuki Alto',
  'Maruti Suzuki Baleno',
  'Maruti Suzuki Brezza',
  'Maruti Suzuki Dzire',
  'Maruti Suzuki Ertiga',
  'Maruti Suzuki Swift',
  'Maruti Suzuki WagonR',
  'Renault Kwid',
  'Skoda Slavia',
  'Tata Altroz',
  'Tata Nexon',
  'Tata Punch',
  'Tata Tiago',
  'Toyota Glanza',
  'Toyota Innova',
  'Volkswagen Virtus',
];

const CarPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (car: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const typed = search.trim();
  const matches = CARS.filter(car =>
    car.toLowerCase().includes(typed.toLowerCase()),
  );

  const choose = (car: string) => {
    onChange(car);
    setOpen(false);
    setSearch('');
  };
  const row = (label: string, car: string) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => choose(car)}
      style={styles.row}>
      <Txt size={16} weight={car === value ? 'bold' : 'medium'}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <>
      <Field
        label="Make and model"
        placeholder="Choose your car  ▾"
        value={value}
        onPress={() => setOpen(true)}
      />
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel="Close the list"
          style={styles.shade}
          onPress={() => setOpen(false)}
        />
        <View style={styles.sheet}>
          <Field
            label="Search cars"
            placeholder="Swift, Nexon, City"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="words"
            maxLength={80}
            grey
          />
          <ScrollView keyboardShouldPersistTaps="handled">
            {matches.map(car => row(car, car))}
            {!!typed && !matches.length && row(`Use “${typed}”`, typed)}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  shade: {flex: 1, backgroundColor: 'rgba(20, 18, 15, 0.5)'},
  sheet: {
    height: '60%',
    padding: 20,
    gap: 8,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.white,
  },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});

export default CarPicker;
