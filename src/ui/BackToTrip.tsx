import React from 'react';
import {useNavigation} from '@react-navigation/native';

import {Nav} from '../navigation/routes';
import {findLiveTrip} from '../utils/liveTrip';
import {Button} from './Button';
import {colors} from './theme';
import {useLoad} from './useLoad';

// The way back to a trip for someone who has stepped out of it.
const BackToTrip = () => {
  const navigation = useNavigation<Nav>();
  const {data} = useLoad(findLiveTrip);
  if (!data) {
    return null;
  }
  // TypeScript cannot match a name chosen elsewhere to its params.
  const go = navigation.navigate as unknown as (
    name: string,
    params: object,
  ) => void;
  return (
    <Button
      label="Back to your trip"
      height={56}
      color={colors.white}
      textColor={colors.ink}
      style={{marginBottom: 16}}
      onPress={() => go(data.name, data.params)}
    />
  );
};

export default BackToTrip;
