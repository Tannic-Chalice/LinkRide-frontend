import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';

import {ScreenProps} from '../../navigation/routes';
import {getProfile, Profile, saveProfile} from '../../services/account';
import Avatar from '../../ui/Avatar';
import {Button} from '../../ui/Button';
import {Choices, Field, Stack} from '../../ui/Fields';
import {Loading, Problem} from '../../ui/Message';
import Screen, {useAction} from '../../ui/Screen';
import {Title} from '../../ui/Text';
import {colors} from '../../ui/theme';
import {useLoad} from '../../ui/useLoad';

const GENDERS = ['Female', 'Male', 'Other'] as const;

const MyDetailsScreen = ({navigation}: ScreenProps<'MyDetails'>) => {
  const {data, error, retry} = useLoad(getProfile);
  if (error) {
    return <Problem error={error} onRetry={retry} back />;
  }
  return data ? (
    <Details profile={data} onSaved={navigation.goBack} />
  ) : (
    <Loading />
  );
};

const Details = ({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: () => void;
}) => {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber);
  const [gender, setGender] = useState(profile.gender);
  const [choosing, setChoosing] = useState(false);
  const {toast, busy, run} = useAction();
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
          onPress={() =>
            run(async () => {
              await saveProfile({fullName, phoneNumber, gender});
              onSaved();
            })
          }
        />
      }>
      <Title size={44}>My details</Title>
      <View style={styles.photo}>
        <Avatar name={fullName} size={104} />
      </View>
      <Stack gap={10}>
        <Field
          label="Name"
          grey
          value={fullName}
          onChangeText={setFullName}
          maxLength={100}
        />
        <Field
          label="Phone"
          grey
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          maxLength={16}
        />
        <Field
          label="College email"
          grey
          value={profile.collegeEmail}
          editable={false}
        />
        <Field
          label="Gender"
          grey
          value={gender ?? ''}
          placeholder="Not set"
          onPress={() => setChoosing(!choosing)}
        />
        {choosing && (
          <Choices
            options={GENDERS}
            value={gender as (typeof GENDERS)[number]}
            onChange={value => {
              setGender(value);
              setChoosing(false);
            }}
          />
        )}
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  photo: {alignItems: 'center', marginVertical: 26},
});

export default MyDetailsScreen;
