import React, {useState} from 'react';
import {Image, StyleSheet, View} from 'react-native';

import {Title} from './Text';
import {CARD_COLORS, colors, textOn} from './theme';
import {dropStaleLink} from '../state/photoLinks';
import {loadPhoto} from '../services/photos';
import {usePhoto} from './usePhoto';

// Someone's photo. Without one, their initials on a colour that always stays
// the same for the same name.
const Avatar = ({
  name,
  size = 48,
  ring,
  on,
  userId,
}: {
  name: string;
  // Whose photo to show. Left out, only the initials are drawn.
  userId?: string;
  size?: number;
  // The colour of a border around the picture.
  ring?: string;
  // What it stands on, so that it never has the same colour.
  on?: string;
}) => {
  const url = usePhoto(userId);
  const [broken, setBroken] = useState<string>();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  const own = CARD_COLORS[sum % CARD_COLORS.length];
  const color = own === on ? CARD_COLORS[(sum + 1) % CARD_COLORS.length] : own;
  return (
    <View
      accessible={false}
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          borderColor: ring ?? colors.ink,
          borderWidth: ring ? size * 0.05 : 1.5,
        },
      ]}>
      <Title size={size * 0.36} color={textOn(color)}>
        {initials}
      </Title>
      {!!url && url !== broken && (
        <Image
          source={{uri: url}}
          style={[StyleSheet.absoluteFill, {borderRadius: size / 2}]}
          onError={() => {
            setBroken(url);
            // The link may only have run out.
            if (dropStaleLink(userId!)) {
              loadPhoto(userId!);
            }
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {alignItems: 'center', justifyContent: 'center'},
});

export default Avatar;
