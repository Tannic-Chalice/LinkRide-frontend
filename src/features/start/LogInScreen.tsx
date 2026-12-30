import React, {useState} from 'react';
import {Image, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getCollege} from '../../services/account';
import {ApiError, loginAPI} from '../../services/api';
import {saveAuthData} from '../../services/storage';
import {Button, Link} from '../../ui/Button';
import {Field, Stack} from '../../ui/Fields';
import Screen, {useAction} from '../../ui/Screen';
import {Title} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';
import {afterLogIn} from './afterLogIn';

const LogInScreen = ({navigation, route}: ScreenProps<'LogIn'>) => {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const {toast, show, busy, run} = useAction();
  const domain = useLoad(getCollege).data?.emailDomain;

  const submit = () => {
    if (!email.trim() || !password) {
      return show('Enter your email and password.');
    }
    run(
      async () => {
        const auth = await loginAPI(email, password);
        await saveAuthData(auth.accessToken!, auth.refreshToken!, auth.user);
        await afterLogIn(navigation);
      },
      error => {
        if (error instanceof ApiError && error.code === 'EMAIL_NOT_CONFIRMED') {
          navigation.navigate('CheckEmail', {email: email.trim()});
          return true;
        }
        if (error instanceof ApiError && error.code === 'VALIDATION_ERROR') {
          show('Wrong email or password. Try again.');
          return true;
        }
      },
    );
  };

  return (
    <Screen
      color={colors.orange}
      toast={toast}
      behind={
        <>
          <View style={[styles.circle, styles.lime]}>
            <Image
              source={require('../../assets/images/people/rider1.jpg')}
              style={styles.photo}
            />
          </View>
          <View style={[styles.circle, styles.blue]}>
            <Image
              source={require('../../assets/images/people/rider2.jpg')}
              style={styles.photo}
            />
          </View>
        </>
      }
      footer={
        <>
          <Button label="Log in" busy={busy} onPress={submit} />
          <Link
            label="New here?  Make an account"
            onPress={() => navigation.replace('SignUp')}
          />
        </>
      }>
      <Title size={96} style={styles.title}>
        {'Back\nfor\nmore?'}
      </Title>
      <Stack gap={10}>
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
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          onSubmitEditing={submit}
        />
      </Stack>
      <Link
        label="Forgot password?"
        align="flex-end"
        onPress={() => navigation.navigate('ForgotPassword')}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {marginTop: 44, marginBottom: 52, marginLeft: 4},
  circle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lime: {
    width: 96,
    height: 96,
    borderRadius: 48,
    top: 96,
    right: 26,
    backgroundColor: colors.lime,
  },
  blue: {
    width: 72,
    height: 72,
    borderRadius: 36,
    top: 200,
    right: 22,
    backgroundColor: colors.blue,
  },
  photo: {width: '84%', height: '84%', borderRadius: 48},
});

export default LogInScreen;
