import { View, Text, StyleSheet } from 'react-native';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>The Developer is: </Text>
      <Text style={styles.title}>Himanshu Dhanwant</Text>
      <Text style={styles.message}>Thanks for viewing my profile!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: '#666', marginTop: 10 },
  message: { color: '#666', marginTop: 20 }
});