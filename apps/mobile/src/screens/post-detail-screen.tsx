import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

export function PostDetailScreen({ route }: any) {
  const { id } = route.params;
  // TODO: Fetch post from API

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Post {id}</Text>
      <Text style={styles.content}>Loading post content...</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  content: { fontSize: 16, lineHeight: 24, color: '#333' },
});
