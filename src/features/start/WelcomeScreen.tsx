import React from 'react';
import {Image, StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {Button, Link} from '../../ui/Button';
import {Rise, Slide} from '../../ui/Enter';
import Screen from '../../ui/Screen';
import {Title, Txt} from '../../ui/Text';
import {colors} from '../../ui/theme';

const WelcomeScreen = ({navigation}: ScreenProps<'Welcome'>) => (
  <Screen
    color={colors.blue}
    behind={
      <>
        <Slide x={220} y={-80} style={[styles.circle, styles.lime]}>
          <Image
            source={require('../../assets/images/people/rider1.jpg')}
            style={styles.photo}
          />
        </Slide>
        <Slide
          x={-230}
          y={70}
          delay={120}
          style={[styles.circle, styles.orange]}>
          <Image
            source={require('../../assets/images/people/rider2.jpg')}
            style={[styles.photo, styles.wide]}
          />
        </Slide>
      </>
    }
    footer={
      <>
        <Rise delay={450} style={styles.words}>
          <Title size={72} color={colors.white}>
            {'Campus,\nshared.'}
          </Title>
          <Txt size={16} color={colors.white}>
            Get a seat with someone from your college.
          </Txt>
        </Rise>
        <Button
          label="Make an account"
          color={colors.lime}
          onPress={() => navigation.navigate('SignUp')}
        />
        <Link
          label="I already have one"
          color={colors.white}
          onPress={() => navigation.navigate('LogIn')}
        />
      </>
    }
  />
);

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lime: {
    width: 300,
    height: 300,
    borderRadius: 150,
    top: 90,
    right: -60,
    backgroundColor: colors.lime,
  },
  orange: {
    width: 150,
    height: 150,
    borderRadius: 75,
    top: 250,
    left: 40,
    backgroundColor: colors.orange,
  },
  photo: {width: '56%', height: '56%', borderRadius: 100},
  wide: {width: '80%', height: '80%'},
  words: {gap: 20, marginBottom: 20, marginLeft: 4},
});

export default WelcomeScreen;
