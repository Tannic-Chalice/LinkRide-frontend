import React, {useState} from 'react';

import {ScreenProps} from '../../navigation/routes';
import {deleteAccount} from '../../services/account';
import {logOut, logOutIfRefused} from '../../state/logOut';
import {Button} from '../../ui/Button';
import {Field, Stack} from '../../ui/Fields';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

const DeleteAccountScreen = ({navigation}: ScreenProps<'DeleteAccount'>) => {
  const [password, setPassword] = useState('');
  const {toast, show, busy, run} = useAction();
  const remove = () => {
    if (!password) {
      return show('Enter your password.');
    }
    run(async () => {
      await deleteAccount(password).catch(logOutIfRefused);
      await logOut();
      navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
    });
  };
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <Button
          label="Delete my account"
          color={colors.orange}
          busy={busy}
          onPress={remove}
        />
      }>
      <Title size={44}>Delete account</Title>
      <Stack gap={14}>
        <Txt size={15}>
          This removes your name, email, phone, gender, number plates, your
          trusted contact, saved places and notifications. Upcoming rides and
          bookings are cancelled and the others are told.
        </Txt>
        <Txt size={15}>
          Some ride and safety records stay, without your name.
        </Txt>
        <Txt size={15} weight="bold">
          This cannot be undone.
        </Txt>
        <Field
          label="Password"
          grey
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />
      </Stack>
    </Screen>
  );
};

export default DeleteAccountScreen;
