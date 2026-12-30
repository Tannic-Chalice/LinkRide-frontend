import React from 'react';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import BackHeader from '../../components/BackHeader';
import GradientScreen from '../../components/GradientScreen';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

// Placeholder copy from the Figma design.
const ABOUT =
  'Our Driver App is the nucleus of our transportation network, enabling drivers to effortlessly book trips and access vital details. Tailored for driver convenience, the app allows seamless input of trip specifics, ensuring smooth experiences for both drivers and passengers. Transparency is prioritized, with comprehensive trip information available, including estimated fares and distances, empowering informed decision-making. Safety features such as real-time navigation and emergency assistance provide peace of mind. Additionally, the app fosters a community among drivers, offering resources and feedback channels for continuous support and improvement. Join our network to experience the reliability, efficiency, and security our Driver Application offers, revolutionizing transportation one trip at a time. With our app, drivers can navigate confidently, knowing they have all the necessary tools at their fingertips to deliver exceptional service while ensuring passenger safety.';

export default function AboutScreen({navigation}: Props) {
  return (
    <GradientScreen>
      <BackHeader title="About" onBack={navigation.goBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.text}>{ABOUT}</Text>
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
    paddingBottom: 40,
    paddingHorizontal: 21,
  },
  text: {
    textAlign: 'justify',
    fontFamily: fonts.heading,
    fontSize: 12,
    lineHeight: 22,
    color: colors.textTertiary,
  },
});
