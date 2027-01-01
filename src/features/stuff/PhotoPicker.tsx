import React from 'react';
import {StyleSheet, View} from 'react-native';
import ImagePicker, {Options} from 'react-native-image-crop-picker';

import {removePhoto, uploadPhoto} from '../../services/photos';
import Avatar from '../../ui/Avatar';
import {Link} from '../../ui/Button';
import {usePhoto} from '../../ui/usePhoto';

// Square, and small enough to send on a slow connection.
const OPTIONS: Options = {
  width: 512,
  height: 512,
  cropping: true,
  mediaType: 'photo',
  forceJpg: true,
  compressImageQuality: 0.8,
};

const REFUSED: Record<string, string> = {
  E_NO_CAMERA_PERMISSION:
    'Allow the camera for LinkRide in your phone’s settings.',
  E_NO_LIBRARY_PERMISSION:
    'Allow photos for LinkRide in your phone’s settings.',
};

// Null when they closed the picker without choosing.
const pick = async (open: typeof ImagePicker.openPicker) => {
  try {
    return await open(OPTIONS);
  } catch (error) {
    const {code} = error as {code?: string};
    if (code === 'E_PICKER_CANCELLED') {
      return null;
    }
    throw REFUSED[code ?? ''] ? new Error(REFUSED[code!]) : error;
  }
};

// My photo, with the ways to change it. `run` shows what went wrong.
const PhotoPicker = ({
  userId,
  name,
  run,
}: {
  userId: string;
  name: string;
  run: (action: () => Promise<unknown>) => void;
}) => {
  const url = usePhoto(userId);
  const add = (open: typeof ImagePicker.openPicker) =>
    run(async () => {
      const picture = await pick(open);
      if (picture) {
        await uploadPhoto(userId, picture);
      }
    });
  return (
    <View style={styles.photo}>
      <Avatar name={name} userId={userId} size={104} />
      <View style={styles.links}>
        <Link
          label="Take a photo"
          onPress={() =>
            add(options =>
              ImagePicker.openCamera({...options, useFrontCamera: true}),
            )
          }
        />
        <Link
          label="Choose from gallery"
          onPress={() => add(ImagePicker.openPicker)}
        />
        {!!url && (
          <Link
            label="Remove photo"
            onPress={() => run(() => removePhoto(userId))}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  photo: {alignItems: 'center', marginVertical: 26, gap: 14},
  links: {flexDirection: 'row', flexWrap: 'wrap', gap: 20},
});

export default PhotoPicker;
