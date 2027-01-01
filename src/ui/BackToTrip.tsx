import React from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';

import {Nav} from '../navigation/routes';
import {findLiveTrip, goToTrip} from '../utils/liveTrip';
import {Button} from './Button';
import {colors} from './theme';
import {useLoad} from './useLoad';

// The way back to a trip for someone who has stepped out of it.
const BackToTrip = () => {
  const navigation = useNavigation<Nav>();
  const {name} = useRoute();
  const {data} = useLoad(findLiveTrip);
  if (!data) {
    return null;
  }
  return (
    <Button
      label="Back to your trip"
      height={56}
      color={colors.white}
      textColor={colors.ink}
      style={{marginBottom: 16}}
      onPress={() =>
        goToTrip(navigation.navigate, name as 'Home' | 'DriverHome', data)
      }
    />
  );
};

export default BackToTrip;
