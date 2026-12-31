import React, {useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {signupAPI} from '../../services/api';
import {saveAuthData} from '../../services/storage';
import {Button, Link} from '../../ui/Button';
import {Field, Stack} from '../../ui/Fields';
import Screen, {useAction} from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {afterLogIn} from './afterLogIn';

const SignUpScreen = ({navigation}: ScreenProps<'SignUp'>) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const {toast, show, busy, run} = useAction();
  const domain = useLoad(getCollege).data?.emailDomain;

  const submit = () => {
    const digits = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!name.trim()) {
      return show('Enter your name.');
    }
    if (digits.length !== 10) {
      return show('Enter a 10 digit phone number.');
    }
    if (domain && !email.trim().toLowerCase().endsWith(`@${domain}`)) {
      return show('Use your college email address.');
    }
    if (password.length < 8) {
      return show('Use at least 8 characters for the password.');
    }
    if (!accepted) {
      return show('Accept the terms to create your account.');
    }
    run(async () => {
      const auth = await signupAPI(
        name,
        `+91${digits}`,
        email,
        password,
        password,
      );
      if (auth.accessToken) {
        await saveAuthData(auth.accessToken, auth.refreshToken!, auth.user);
        await afterLogIn(navigation);
      } else {
        navigation.replace('CheckEmail', {email: email.trim()});
      }
    });
  };

  return (
    <Screen
      color={colors.blue}
      toast={toast}
      behind={
        <>
          <View style={styles.lime} />
          <View style={styles.orange} />
        </>
      }
      footer={
        <>
          <Button
            label="Create account"
            color={colors.lime}
            busy={busy}
            onPress={submit}
          />
          <Link
            label="Already have an account?  Log in"
            color={colors.white}
            onPress={() => navigation.replace('LogIn')}
          />
        </>
      }>
      <Title size={96} color={colors.white} style={styles.title}>
        {'Hop\nin.'}
      </Title>
      <Txt size={16} color={colors.white} style={styles.lead}>
        Rides with people from your college.
      </Txt>
      <Stack>
        <Field
          label="Name"
          placeholder="Your full name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          maxLength={100}
        />
        <Field
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel"
          maxLength={16}
        />
        <Field
          label="College email"
          placeholder={`you@${domain || 'college.edu'}`}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Field
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="I accept the terms and privacy notice"
          accessibilityState={{checked: accepted}}
          onPress={() => setAccepted(!accepted)}
          hitSlop={6}>
          <Txt size={14} color={colors.white}>
            {accepted ? '☑' : '☐'}  I accept the terms and privacy notice
          </Txt>
        </Pressable>
        <Link
          label="Read the terms"
          color={colors.white}
          onPress={() => navigation.navigate('Terms')}
        />
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginTop: 44, marginLeft: 4},
  lead: {marginTop: 16, marginBottom: 20, marginLeft: 4},
  lime: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: 60,
    right: -80,
    backgroundColor: colors.lime,
  },
  orange: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    top: 200,
    right: 0,
    backgroundColor: colors.orange,
  },
});

export default SignUpScreen;
