import React, {useState} from 'react';
import {Image} from 'react-native';

// Not every make and model has a picture, so nothing shows when it is missing.
const CarPicture = ({url}: {url: string}) => {
  const [missing, setMissing] = useState(false);
  return missing ? null : (
    <Image
      source={{uri: url}}
      onError={() => setMissing(true)}
      resizeMode="contain"
      style={{width: 124, height: 78}}
    />
  );
};

export default CarPicture;
