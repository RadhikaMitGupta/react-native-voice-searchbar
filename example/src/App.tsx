import { useState } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  StatusBar,
  View,
  StyleSheet,
} from 'react-native';
import { VoiceSearchBar } from 'react-native-voice-searchbar';

export default function App() {
  const [query, setQuery] = useState('');
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <VoiceSearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={(text) => console.log('Search:', text)}
          language="en-US"
          onSpeechError={(error) => Alert.alert('Voice search', error.message)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    paddingTop:
      Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 20 : 20,
  },
});
