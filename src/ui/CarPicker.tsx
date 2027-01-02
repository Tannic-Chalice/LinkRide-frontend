import React, {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, View} from 'react-native';

import {Field} from './Fields';
import {Txt} from './Text';
import {colors} from './theme';

// Common cars here. The backend has a picture for most of them (CarImages.java).
const CARS = [
  'Honda Amaze',
  'Honda City',
  'Honda Civic',
  'Honda Elevate',
  'Honda Jazz',
  'Hyundai Accent',
  'Hyundai Alcazar',
  'Hyundai Creta',
  'Hyundai Eon',
  'Hyundai Exter',
  'Hyundai Grand i10',
  'Hyundai i20',
  'Hyundai Santro',
  'Hyundai Tucson',
  'Hyundai Venue',
  'Hyundai Verna',
  'Kia Seltos',
  'Kia Sonet',
  'Mahindra Bolero',
  'Mahindra KUV100',
  'Mahindra Scorpio',
  'Mahindra Thar',
  'Mahindra TUV300',
  'Mahindra XUV3XO',
  'Mahindra XUV500',
  'Mahindra XUV700',
  'Maruti Suzuki Alto',
  'Maruti Suzuki Baleno',
  'Maruti Suzuki Brezza',
  'Maruti Suzuki Celerio',
  'Maruti Suzuki Ciaz',
  'Maruti Suzuki Dzire',
  'Maruti Suzuki Eeco',
  'Maruti Suzuki Ertiga',
  'Maruti Suzuki Fronx',
  'Maruti Suzuki Grand Vitara',
  'Maruti Suzuki Ignis',
  'Maruti Suzuki Invicto',
  'Maruti Suzuki Jimny',
  'Maruti Suzuki Omni',
  'Maruti Suzuki S-Presso',
  'Maruti Suzuki Swift',
  'Maruti Suzuki Victoris',
  'Maruti Suzuki WagonR',
  'Renault Kwid',
  'Skoda Slavia',
  'Tata Altroz',
  'Tata Curvv',
  'Tata Harrier',
  'Tata Nexon',
  'Tata Punch',
  'Tata Safari',
  'Tata Sierra',
  'Tata Tiago',
  'Tata Tigor',
  'Toyota Camry',
  'Toyota Etios',
  'Toyota Fortuner',
  'Toyota Glanza',
  'Toyota Innova',
  'Toyota Innova Hycross',
  'Toyota Rumion',
  'Toyota Urban Cruiser Hyryder',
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
