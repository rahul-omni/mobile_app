// src/components/SafeAreaView.tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeAreaViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  top?: boolean;
  bottom?: boolean;
  left?: boolean;
  right?: boolean;
  all?: boolean;
}

export const SafeAreaView: React.FC<SafeAreaViewProps> = ({
  children,
  style,
  top = true,
  bottom = true,
  left = false,
  right = false,
  all = false,
}) => {
  const insets = useSafeAreaInsets();

  const safeAreaStyle = {
    paddingTop: (top || all) ? insets.top : 0,
    paddingBottom: (bottom || all) ? insets.bottom : 0,
    paddingLeft: (left || all) ? insets.left : 0,
    paddingRight: (right || all) ? insets.right : 0,
  };

  return (
    <View style={[styles.container, safeAreaStyle, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SafeAreaView;
