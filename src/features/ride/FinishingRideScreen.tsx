import React from 'react';

import {ScreenProps} from '../../navigation/routes';
import Message, {Loading, Problem} from '../../ui/Message';
import {colors} from '../../ui/theme';
import {useBooking} from '../../ui/useBooking';
import {first} from '../../utils/words';

// Ratings open only once the driver has ended the ride, so wait here for that.
const FinishingRideScreen = ({
  navigation,
  route,
}: ScreenProps<'FinishingRide'>) => {
  const {bookingId, name, userId} = route.params;
  const {data, error, retry} = useBooking(
    bookingId,
    ['CHECKED_IN'],
    booking => {
      if (booking.status !== 'COMPLETED') {
        return false;
      }
      navigation.replace('Rate', {bookingId, name, userId});
      return true;
    },
  );
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  if (!data) {
    return <Loading />;
  }
  return (
    <Message
      color={colors.orange}
      icon="clockBig"
      loop
      title={'Almost\ndone'}
      body={`Waiting for ${first(
        name,
      )} to end the ride. You can rate as soon as that happens.`}
      link={{label: 'Skip rating', onPress: () => navigation.popToTop()}}
    />
  );
};

export default FinishingRideScreen;
