import React from 'react';
import {Linking} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {Routes} from '../../navigation/routes';
import Message from '../../ui/Message';
import {colors} from '../../ui/theme';

const UpdateScreen = ({
  navigation,
  route,
}: NativeStackScreenProps<Routes, 'Update'>) => {
  const {version, url} = route.params;
  return (
    <Message
      color={colors.blue}
      icon="ridesBig"
      circle={colors.lime}
      iconColor={colors.ink}
      title={'Fresh ride\nready'}
      body={`Version ${version} is out. Download it, then open the file to install. You stay logged in.`}
      primary={{
        label: 'Download update',
        onPress: () => Linking.openURL(url),
      }}
      link={{label: 'Not now', onPress: () => navigation.goBack()}}
    />
  );
};

export default UpdateScreen;
