import React, {useState} from 'react';
import {Alert} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {
  getTrustedContact,
  removeTrustedContact,
  saveTrustedContact,
  TrustedContact,
} from '../../services/account';
import {Button, Link} from '../../ui/Button';
import {Field, Stack} from '../../ui/Fields';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';

// The same rule as the server's.
const PHONE = /^\+?[0-9][0-9 -]{5,18}$/;

const TrustedContactScreen = ({navigation}: ScreenProps<'TrustedContact'>) => {
  const {data, error, retry} = useLoad(getTrustedContact);
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  // Null means nobody is saved yet.
  return data !== undefined ? (
    <Form saved={data} onDone={navigation.goBack} />
  ) : (
    <Loading />
  );
};

const Form = ({
  saved,
  onDone,
}: {
  saved: TrustedContact | null;
  onDone: () => void;
}) => {
  const [name, setName] = useState(saved?.name ?? '');
  const [phone, setPhone] = useState(saved?.phone ?? '');
  const {toast, show, busy, run} = useAction();
  const save = () => {
    const contact = {name: name.trim(), phone: phone.trim()};
    if (!contact.name) {
      return show('Enter their name.');
    }
    if (!PHONE.test(contact.phone)) {
      return show('Enter a phone number.');
    }
    run(async () => {
      await saveTrustedContact(contact);
      onDone();
    });
  };
  const confirmRemove = () =>
    Alert.alert('Remove this contact?', undefined, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        onPress: () =>
          run(async () => {
            await removeTrustedContact();
            onDone();
          }),
      },
    ]);
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <Button
          label="Save"
          textColor={colors.lime}
          busy={busy}
          onPress={save}
        />
      }>
      <Title size={44}>Trusted contact</Title>
      <Stack gap={14}>
        <Txt size={15}>
          Save one person to reach in an emergency. LinkRide does not contact
          them yet.
        </Txt>
        <Field
          label="Name"
          grey
          value={name}
          onChangeText={setName}
          maxLength={100}
        />
        <Field
          label="Phone"
          grey
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        {saved && (
          <Link
            label="Remove contact"
            color={colors.orange}
            onPress={confirmRemove}
          />
        )}
      </Stack>
    </Screen>
  );
};

export default TrustedContactScreen;
