import React, {useState} from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Avatar from '../../components/Avatar';
import BackHeader from '../../components/BackHeader';
import PrimaryButton from '../../components/PrimaryButton';
import {StandInIcon} from '../../components/StandInIcons';
import {RootStackParamList} from '../../navigation/types';
import {rateRide} from '../../services/jobs';
import {colors, fonts} from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RateTrip'>;

const STARS = [1, 2, 3, 4, 5];

export default function RateTripScreen({navigation, route}: Props) {
  const insets = useSafeAreaInsets();
  const {name} = route.params;
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    if (stars === 0) {
      Alert.alert('Choose a rating', 'Tap the stars to rate your trip.');
      return;
    }
    await rateRide(name, stars, comment.trim());
    navigation.navigate('Home');
    Alert.alert('Thank you', 'Your review has been submitted.');
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <BackHeader title="Feedback" onBack={() => navigation.navigate('Home')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingBottom: insets.bottom + 24},
        ]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Avatar name={name} size={92} />
          </View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.question}>How is your trip?</Text>
          <Text style={styles.body}>
            Your feedback will help improve driving experience
          </Text>
          <View style={styles.stars}>
            {STARS.map(star => (
              <TouchableOpacity
                key={star}
                accessibilityRole="button"
                accessibilityLabel={`${star} ${star === 1 ? 'star' : 'stars'}`}
                accessibilityState={{selected: star <= stars}}
                style={styles.star}
                onPress={() => setStars(star)}>
                <StandInIcon
                  name="star"
                  filled
                  size={42}
                  color={star <= stars ? colors.primary : colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            accessibilityLabel="Additional comments"
            style={styles.input}
            placeholder="Additional comments..."
            placeholderTextColor={colors.calendarLine}
            value={comment}
            onChangeText={setComment}
            multiline
          />
          <PrimaryButton label="Submit Review" onPress={handleSubmit} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primarySoft,
  },
  content: {
    paddingTop: 110,
    paddingHorizontal: 20,
  },
  card: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: colors.white,
    elevation: 2,
  },
  avatar: {
    alignSelf: 'center',
    marginTop: -46,
  },
  name: {
    marginTop: 14,
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 17,
    lineHeight: 23,
    color: colors.textPrimary,
  },
  question: {
    marginTop: 28,
    textAlign: 'center',
    fontFamily: fonts.formMedium,
    fontSize: 23,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  body: {
    marginTop: 12,
    marginHorizontal: 20,
    textAlign: 'center',
    fontFamily: fonts.form,
    fontSize: 16,
    lineHeight: 21,
    color: colors.balance,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 32,
  },
  star: {
    flex: 1,
    maxWidth: 58,
    alignItems: 'center',
  },
  input: {
    height: 116,
    marginBottom: 30,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    textAlignVertical: 'top',
    fontFamily: fonts.form,
    fontSize: 16,
    color: colors.black,
    backgroundColor: colors.surface,
  },
});
