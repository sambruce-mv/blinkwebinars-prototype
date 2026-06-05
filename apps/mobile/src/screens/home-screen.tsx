import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mindvalley AI</Text>
      <Text style={styles.subtitle}>AI-powered knowledge platform</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('PostList')}>
        <Text style={styles.buttonText}>Browse Posts</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={() => navigation.navigate('Search')}>
        <Text style={[styles.buttonText, styles.secondaryText]}>Search Documents</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 40 },
  button: { backgroundColor: '#7C3AED', padding: 16, borderRadius: 8, width: '100%', alignItems: 'center', marginBottom: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryButton: { backgroundColor: '#F1F5F9' },
  secondaryText: { color: '#333' },
});
