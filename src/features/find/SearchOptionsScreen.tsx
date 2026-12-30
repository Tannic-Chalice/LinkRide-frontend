import React, {useState} from 'react';
import {StyleSheet} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {setSearchOptions} from '../../state/searchOptions';
import {Button} from '../../ui/Button';
import {Choices} from '../../ui/Fields';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

const SEATS = [1, 2, 3] as const;
const WALKS = [250, 500, 750] as const;
const meters = (value: number) => `${value} m`;

const SearchOptionsScreen = ({
  navigation,
  route,
}: ScreenProps<'SearchOptions'>) => {
  const [options, setOptions] = useState(route.params.options);
  const change = (part: Partial<typeof options>) =>
    setOptions({...options, ...part});
  return (
    <Screen
      color={colors.white}
      back
      footer={
        <Button
          label="Apply"
          textColor={colors.lime}
          onPress={() => {
            setSearchOptions(options);
            navigation.goBack();
          }}
        />
      }>
      <Title size={52}>{'Fine\ntune'}</Title>
      <Txt weight="semibold" style={styles.label}>
        Seats you need
      </Txt>
      <Choices
        options={SEATS}
        value={options.seats as 1}
        onChange={seats => change({seats})}
      />
      <Txt weight="semibold" style={styles.label}>
        Walk to pickup, at most
      </Txt>
      <Choices
        options={WALKS}
        format={meters}
        value={options.walkToPickup as 250}
        onChange={walkToPickup => change({walkToPickup})}
      />
      <Txt weight="semibold" style={styles.label}>
        Walk from drop, at most
      </Txt>
      <Choices
        options={WALKS}
        format={meters}
        value={options.walkFromDrop as 250}
        onChange={walkFromDrop => change({walkFromDrop})}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  label: {marginTop: 32, marginBottom: 10, marginLeft: 4},
});

export default SearchOptionsScreen;
