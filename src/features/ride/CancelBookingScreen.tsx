import React, {useState} from 'react';

import {ScreenProps} from '../../navigation/routes';
import {cancelBooking} from '../../services/rides';
import {Button, Link} from '../../ui/Button';
import {Option, Stack} from '../../ui/Fields';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

const REASONS = [
  'Plans changed',
  'Running late',
  'Found another ride',
  'Something else',
];

const CancelBookingScreen = ({
  navigation,
  route,
}: ScreenProps<'CancelBooking'>) => {
  const {bookingId, driver} = route.params;
  const [reason, setReason] = useState(REASONS[0]);
  const {toast, busy, run} = useAction();
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <>
          <Button
            label="Yes, cancel it"
            color={colors.orange}
            busy={busy}
            onPress={() =>
              run(async () => {
                await cancelBooking(bookingId, reason);
                navigation.navigate('Trips');
              })
            }
          />
          <Link label="Keep my seat" onPress={navigation.goBack} />
        </>
      }>
      <Title size={56}>{'Cancel\nthis ride?'}</Title>
      <Txt color={colors.muted} style={{marginTop: 18, marginBottom: 24}}>
        {driver} is told right away and your seat opens up.
      </Txt>
      <Stack gap={12}>
        {REASONS.map(item => (
          <Option
            key={item}
            label={item}
            selected={item === reason}
            onPress={() => setReason(item)}
          />
        ))}
      </Stack>
    </Screen>
  );
};

export default CancelBookingScreen;
