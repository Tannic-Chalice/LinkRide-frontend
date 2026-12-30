import React, {useState} from 'react';
import {StyleSheet, TextInput} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {ReportReason, sendReport} from '../../services/account';
import {Button} from '../../ui/Button';
import {Option, Stack} from '../../ui/Fields';
import Message from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors, fonts} from '../../ui/theme';

const REASONS: [ReportReason, string][] = [
  ['UNSAFE_DRIVING', 'Unsafe driving'],
  ['RUDE', 'Rude or harassing'],
  ['DID_NOT_SHOW_UP', 'Did not show up'],
  ['WRONG_CAR_OR_PERSON', 'Wrong car or person'],
  ['SOMETHING_ELSE', 'Something else'],
];

const ReportScreen = ({navigation, route}: ScreenProps<'Report'>) => {
  const bookingId = route.params?.bookingId;
  const [reason, setReason] = useState<ReportReason>();
  const [details, setDetails] = useState('');
  const {toast, show, busy, run} = useAction();
  const send = () => {
    if (!reason) {
      return show('Choose what happened.');
    }
    run(async () => {
      await sendReport({
        reason,
        bookingId,
        details: details.trim() || undefined,
      });
      navigation.replace('ReportSent', {aboutPerson: !!bookingId});
    });
  };
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <Button
          label="Send report"
          color={colors.orange}
          busy={busy}
          onPress={send}
        />
      }>
      <Title size={52}>{'What\nhappened?'}</Title>
      <Txt color={colors.muted} style={styles.lead}>
        Only your college admin sees this.
      </Txt>
      <Stack gap={10}>
        {REASONS.map(([value, label]) => (
          <Option
            key={value}
            label={label}
            height={52}
            selected={value === reason}
            onPress={() => setReason(value)}
          />
        ))}
        <TextInput
          accessibilityLabel="Details"
          placeholder="Add details (optional)"
          placeholderTextColor={colors.muted}
          value={details}
          onChangeText={setDetails}
          multiline
          maxLength={2000}
          style={styles.details}
        />
      </Stack>
    </Screen>
  );
};

export const ReportSentScreen = ({
  navigation,
  route,
}: ScreenProps<'ReportSent'>) => (
  <Message
    color={colors.ink}
    icon="checkBig"
    circle={colors.lime}
    title="Sent."
    titleSize={72}
    titleColor={colors.lime}
    body={`An admin will look at it.${
      route.params.aboutPerson
        ? ' You will not be matched with this person again.'
        : ''
    }`}
    primary={{
      label: 'Back',
      onPress: () =>
        navigation.canGoBack()
          ? navigation.goBack()
          : navigation.navigate('Home'),
    }}
  />
);

const styles = StyleSheet.create({
  lead: {marginTop: 16, marginBottom: 20},
  details: {
    minHeight: 52,
    maxHeight: 120,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 24,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
});

export default ReportScreen;
