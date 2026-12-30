import React, {useState} from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import PrimaryButton from '../../components/PrimaryButton';
import {Language, LANGUAGES} from '../../data/signInText';
import {RootStackParamList} from '../../navigation/types';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Language'>;

export default function LanguageScreen({navigation}: Props) {
  const [language, setLanguage] = useState<Language>('English');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.card}>
        <View style={styles.brand}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
          />
          <Text style={styles.name}>LinkRide</Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          Select Language / भाषा चुने
        </Text>
        {LANGUAGES.map(({id, label}) => {
          const checked = id === language;
          return (
            <TouchableOpacity
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={id}
              accessibilityState={{checked}}
              style={styles.option}
              onPress={() => setLanguage(id)}>
              <View style={[styles.box, checked && styles.boxChecked]} />
              <Text style={styles.label}>{label}</Text>
            </TouchableOpacity>
          );
        })}
        <PrimaryButton
          label="Continue"
          variant="white"
          style={styles.button}
          onPress={() => navigation.navigate('SignIn', {language})}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primarySoft,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 34,
  },
  card: {
    paddingVertical: 34,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: 16,
  },
  logo: {
    width: 44,
    height: 44,
  },
  name: {
    fontFamily: fonts.headingBold,
    fontSize: 28,
    lineHeight: 38,
    color: colors.black,
  },
  title: {
    marginTop: 12,
    marginBottom: 20,
    marginLeft: 16,
    fontFamily: fonts.headingSemiBold,
    fontSize: 18,
    lineHeight: 28,
    color: colors.black,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 41,
    marginLeft: 18,
  },
  box: {
    width: 20,
    height: 20,
    backgroundColor: colors.outline,
  },
  boxChecked: {
    borderWidth: 4,
    borderColor: colors.outline,
    backgroundColor: colors.black,
  },
  label: {
    marginLeft: 11,
    fontFamily: fonts.heading,
    fontSize: 19,
    lineHeight: 30,
    color: colors.black,
  },
  button: {
    marginTop: 44,
  },
});
