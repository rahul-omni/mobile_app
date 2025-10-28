// src/screens/cases/CaseDetailsScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

const CaseDetailsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Case Details</Text>
      <Text style={styles.subtitle}>Detailed case information will be shown here</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.default,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: 'bold',
    color: theme.colors.primary.default,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.default,
    textAlign: 'center',
  },
});

export default CaseDetailsScreen;
