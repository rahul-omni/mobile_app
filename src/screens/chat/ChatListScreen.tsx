// src/screens/chat/ChatListScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';
import { SafeAreaView } from '../../components/SafeAreaView';

const ChatListScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Chats</Text>
      <Text style={styles.subtitle}>Your conversations will be listed here</Text>
    </SafeAreaView>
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

export default ChatListScreen;
