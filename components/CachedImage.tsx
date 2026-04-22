import React, { useState } from 'react';
import { Image, ImageStyle, StyleProp, View } from 'react-native';
import { colors } from '../constants/theme';

interface Props {
  uri?: string;
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function CachedImage({ uri, size = 28, style }: Props) {
  const [error, setError] = useState(false);

  if (!uri || error) {
    return (
      <View
        style={[
          { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceHigh },
          style as any,
        ]}
      />
    );
  }

  return (
    <Image
      source={{ uri, cache: 'force-cache' }}
      style={[{ width: size, height: size, resizeMode: 'contain' }, style]}
      onError={() => setError(true)}
    />
  );
}
