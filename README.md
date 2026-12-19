# react-native-voice-searchbar

A customizable React Native search bar with native voice-to-text support for Android and iOS.

## Features

- Text search with submit and clear actions
- Native speech recognition
- Live speech transcription
- Hindi and English locale support
- Microphone permission handling
- Customizable styles and callbacks
- TypeScript support
- React Native New Architecture / TurboModule integration

## Installation

```bash
yarn add react-native-voice-searchbar
```

For iOS:

```bash
cd ios
pod install
cd ..
```

Rebuild your application after installing the package.

## Usage

```tsx
import React, { useState } from 'react';
import { View } from 'react-native';
import VoiceSearchBar from 'react-native-voice-searchbar';

export default function App() {
  const [query, setQuery] = useState('');

  return (
    <View style={{ padding: 20 }}>
      <VoiceSearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search or speak..."
        language="en-IN"
        onSubmit={(text) => {
          console.log('Search:', text);
        }}
        onSpeechStart={() => {
          console.log('Listening started');
        }}
        onSpeechResult={(result) => {
          console.log('Transcript:', result.value);
          console.log('Final result:', result.isFinal);
        }}
        onSpeechEnd={() => {
          console.log('Listening ended');
        }}
        onSpeechError={(error) => {
          console.log(error.code, error.message);
        }}
      />
    </View>
  );
}
```

## Hindi voice search

```tsx
<VoiceSearchBar
  language="hi-IN"
  placeholder="बोलकर खोजें..."
  onChangeText={(text) => console.log(text)}
/>
```

## Props

| Prop            | Type      | Default            |
| --------------- | --------- | ------------------ |
| value           | string    | undefined          |
| defaultValue    | string    | ''                 |
| placeholder     | string    | Search or speak... |
| language        | string    | en-IN              |
| disabled        | boolean   | false              |
| showVoiceButton | boolean   | true               |
| showClearButton | boolean   | true               |
| interimResults  | boolean   | true               |
| onChangeText    | function  | undefined          |
| onSubmit        | function  | undefined          |
| onSpeechStart   | function  | undefined          |
| onSpeechResult  | function  | undefined          |
| onSpeechEnd     | function  | undefined          |
| onSpeechError   | function  | undefined          |
| containerStyle  | ViewStyle | undefined          |
| inputStyle      | TextStyle | undefined          |

## Platform permissions

### Android

Add the following permission to your example app's
`android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

Speech recognition availability depends on the Android device and its
installed speech recognition service.

### iOS

Add the following keys to your example app's `Info.plist`:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is required for voice search.</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Speech recognition is used to convert your voice into text.</string>
```

## Notes

- Test speech recognition on a physical device.
- The device must support the selected language.
- Speech recognition may require an internet connection depending on the
  device, operating system, and installed speech service.
- Native permissions and speech-recognition APIs must be configured for
  each platform.

## License

MIT
