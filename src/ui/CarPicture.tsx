import React, {useState} from 'react';
import {Image, StyleProp, StyleSheet, View, ViewStyle} from 'react-native';

import {colors} from './theme';

// Not every make and model has a picture, so nothing shows when it is missing.
// The white card suits pictures with and without a background of their own.
const CarPicture = ({
  url,
  width = 124,
  height = 78,
  bare,
  style,
}: {
  url: string | null;
  width?: number | '100%';
  height?: number;
  // Without the white card, for pictures that stand on the page itself.
  bare?: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  const [missing, setMissing] = useState('');
  return !url || missing === url ? null : (
    <View style={[!bare && styles.card, {width, height}, style]}>
      <Image
        source={{uri: url}}
        onError={() => setMissing(url)}
        resizeMode="contain"
        style={styles.picture}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {borderRadius: 20, padding: 6, backgroundColor: colors.white},
  picture: {flex: 1},
});

export default CarPicture;
