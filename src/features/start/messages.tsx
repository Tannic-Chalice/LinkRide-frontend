import React, {useEffect, useState} from 'react';
import {PermissionsAndroid} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege, getProfile, sendReport} from '../../services/account';
import {resendConfirmation, sendPasswordReset} from '../../services/api';
import {askForLocation} from '../../services/location';
import {logOut} from '../../state/logOut';
import {Button} from '../../ui/Button';
import {Field} from '../../ui/Fields';
import Message from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {longDate} from '../../utils/words';

// The app cannot receive pushes until the project has a Firebase
// google-services.json file. Asking for permission before that is pointless.
const PUSH_READY = false;

export const CheckEmailScreen = ({
  navigation,
  route,
}: ScreenProps<'CheckEmail'>) => {
  const {email} = route.params;
  const {toast, busy, run} = useAction();
  return (
    <Message
      color={colors.lime}
      icon="mailBig"
      title={'Check your\nemail'}
      body={`We sent a link to ${email}. Tap it, then come back and log in.`}
      back
      toast={toast}
      busy={busy}
      primary={{
        label: 'I have confirmed',
        onPress: () => navigation.replace('LogIn', {email}),
      }}
      link={{
        label: 'Send it again',
        onPress: () =>
          run(async () => {
            await resendConfirmation(email);
            navigation.navigate('EmailResent');
          }),
      }}
    />
  );
};

export const EmailResentScreen = ({navigation}: ScreenProps<'EmailResent'>) => (
  <Message
    color={colors.lime}
    icon="mailBig"
    title={'Sent\nagain'}
    body="It can take a minute to arrive."
    primary={{label: 'Back', onPress: navigation.goBack}}
  />
);

export const ForgotPasswordScreen = ({
  navigation,
}: ScreenProps<'ForgotPassword'>) => {
  const [email, setEmail] = useState('');
  const {toast, show, busy, run} = useAction();
  const domain = useLoad(getCollege).data?.emailDomain;
  return (
    <Screen
      color={colors.orange}
      back
      toast={toast}
      footer={
        <Button
          label="Send the link"
          busy={busy}
          onPress={() =>
            email.includes('@')
              ? run(async () => {
                  await sendPasswordReset(email);
                  navigation.replace('ResetSent');
                })
              : show('Enter your college email.')
          }
        />
      }>
      <Title size={64}>{'Forgot\nit?'}</Title>
      <Txt size={14} style={{marginVertical: 24}}>
        We will email a reset link to your college address.
      </Txt>
      <Field
        label="College email"
        placeholder={`you@${domain || 'college.edu'}`}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
    </Screen>
  );
};

export const ResetSentScreen = ({navigation}: ScreenProps<'ResetSent'>) => (
  <Message
    color={colors.blue}
    icon="mailBig"
    circle={colors.lime}
    title={'Check your\nemail'}
    body="Open the link to set a new password."
    primary={{
      label: 'Back to log in',
      onPress: () => navigation.navigate('LogIn'),
    }}
  />
);

export const AccountPausedScreen = ({
  navigation,
}: ScreenProps<'AccountPaused'>) => {
  const {data: profile} = useLoad(getProfile, 60000);
  const until = profile?.pausedUntil;
  const over = profile?.paused === false;
  useEffect(() => {
    if (over) {
      navigation.reset({index: 0, routes: [{name: 'Home'}]});
    }
  }, [over, navigation]);
  return (
    <Message
      color={colors.ink}
      icon="lockBig"
      circle={colors.orange}
      title={'Account\npaused'}
      body={`Your college has paused rides for this account${
        until ? ` until ${longDate(until)}` : ''
      }.`}
      primary={{
        label: 'Contact my admin',
        onPress: () => navigation.navigate('ContactAdmin'),
      }}
      link={{
        label: 'Log out',
        color: colors.orange,
        onPress: async () => {
          await logOut();
          navigation.reset({index: 0, routes: [{name: 'Welcome'}]});
        },
      }}
    />
  );
};

export const ContactAdminScreen = ({
  navigation,
}: ScreenProps<'ContactAdmin'>) => {
  const [message, setMessage] = useState('');
  const {toast, show, busy, run} = useAction();
  return (
    <Screen
      color={colors.white}
      back
      toast={toast}
      footer={
        <Button
          label="Send message"
          textColor={colors.lime}
          busy={busy}
          onPress={() =>
            message.trim()
              ? run(async () => {
                  await sendReport({
                    reason: 'ACCOUNT_HELP',
                    details: message.trim(),
                  });
                  navigation.replace('ReportSent', {aboutPerson: false});
                })
              : show('Write your message first.')
          }
        />
      }>
      <Title size={52} style={{marginBottom: 60}}>
        {'Talk to\nyour admin'}
      </Title>
      <Field
        label="Your message"
        grey
        tall
        value={message}
        onChangeText={setMessage}
        placeholder="What should they know?"
        maxLength={2000}
      />
    </Screen>
  );
};

export const AllowLocationScreen = ({
  navigation,
}: ScreenProps<'AllowLocation'>) => {
  const goHome = () =>
    navigation.reset({
      index: 0,
      routes: [{name: PUSH_READY ? 'AllowNotifications' : 'Home'}],
    });
  return (
    <Message
      color={colors.blue}
      icon="pinBig"
      circle={colors.lime}
      title={'Where are\nyou?'}
      body="We use your location to find pickups near you and to track rides."
      primary={{
        label: 'Allow location',
        onPress: async () => {
          await askForLocation();
          goHome();
        },
      }}
      link={{label: 'Not now', onPress: goHome}}
    />
  );
};

export const AllowNotificationsScreen = ({
  navigation,
}: ScreenProps<'AllowNotifications'>) => {
  const goHome = () => navigation.reset({index: 0, routes: [{name: 'Home'}]});
  return (
    <Message
      color={colors.orange}
      icon="bellBig"
      title={'Get a\nbuzz'}
      body="Know the moment a driver says yes or a ride changes."
      primary={{
        label: 'Turn on',
        onPress: async () => {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          goHome();
        },
      }}
      link={{label: 'Not now', onPress: goHome}}
    />
  );
};
