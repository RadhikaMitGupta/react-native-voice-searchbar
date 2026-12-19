
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useVoiceSearch } from '../hooks/useVoiceSearch';
import type { VoiceSearchBarProps } from '../types';
import { styles } from './VoiceSearchBar.styles';

export function VoiceSearchBar({
  value,
  defaultValue = '',
  placeholder = 'Search or speak...',
  language = 'en-IN',
  disabled = false,
  showVoiceButton = true,
  showClearButton = true,
  interimResults = true,
  onChangeText,
  onSubmit,
  onSpeechStart,
  onSpeechResult,
  onSpeechEnd,
  onSpeechError,
  containerStyle,
  inputStyle,
  placeholderTextColor = '#9CA3AF',
  voiceButtonColor,
  voiceButtonActiveColor,
  iconColor,
  clearButtonColor,
  textInputProps,
}: VoiceSearchBarProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);

  const {
    isListening,
    isAvailable,
    transcript,
    error,
    startListening,
    stopListening,
    cancelListening,
  } = useVoiceSearch({
    language,
    interimResults,
    onStart: onSpeechStart,
    onResult: onSpeechResult,
    onEnd: onSpeechEnd,
    onError: onSpeechError,
  });

  const currentValue = value !== undefined ? value : internalValue;

  useEffect(() => {
    if (isListening && transcript) {
      updateValue(transcript);
    }
  }, [transcript, isListening]);

  const updateValue = (text: string) => {
    if (value === undefined) {
      setInternalValue(text);
    }
    onChangeText?.(text);
  };

  const handleVoicePress = async () => {
    if (disabled) {
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      await startListening();
    }
  };

  const handleClear = () => {
    cancelListening();
    updateValue('');
  };

  const handleSubmit = () => {
    stopListening();
    onSubmit?.(currentValue);
  };

  return (
    <View
      style={[
        styles.container,
        disabled && styles.disabled,
        containerStyle,
      ]}
    >
      <TextInput
        {...textInputProps}
        value={currentValue}
        editable={!disabled}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        style={[styles.input, inputStyle]}
        returnKeyType="search"
        onChangeText={updateValue}
        onSubmitEditing={handleSubmit}
        accessibilityLabel="Search"
      />

      {showClearButton && currentValue.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          disabled={disabled}
          onPress={handleClear}
          style={[styles.iconButton, styles.clearButton]}
        >
          <Text
            style={[
              styles.iconText,
              clearButtonColor ? { color: clearButtonColor } : undefined,
            ]}
          >
            ×
          </Text>
        </Pressable>
      )}

      {showVoiceButton && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isListening ? 'Stop voice search' : 'Start voice search'
          }
          accessibilityState={{ selected: isListening, disabled }}
          disabled={disabled || (!isAvailable && !isListening)}
          onPress={handleVoicePress}
          style={[
            styles.iconButton,
            styles.voiceButton,
            isListening && styles.voiceButtonActive,
            voiceButtonColor ? { backgroundColor: voiceButtonColor } : undefined,
            isListening && voiceButtonActiveColor
              ? { backgroundColor: voiceButtonActiveColor }
              : undefined,
          ]}
        >
          {isListening ? (
            <ActivityIndicator color={iconColor || '#DC2626'} />
          ) : (
            <Text
              style={[
                styles.iconText,
                iconColor ? { color: iconColor } : undefined,
              ]}
            >
              🎙
            </Text>
          )}
        </Pressable>
      )}

      {error ? null : null}
    </View>
  );
}

export default VoiceSearchBar;
