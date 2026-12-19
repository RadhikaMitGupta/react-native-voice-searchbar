"use strict";

import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { useVoiceSearch } from "../hooks/useVoiceSearch.js";
import { styles } from "./VoiceSearchBar.styles.js";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
  textInputProps
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const {
    isListening,
    isAvailable,
    transcript,
    error,
    startListening,
    stopListening,
    cancelListening
  } = useVoiceSearch({
    language,
    interimResults,
    onStart: onSpeechStart,
    onResult: onSpeechResult,
    onEnd: onSpeechEnd,
    onError: onSpeechError
  });
  const currentValue = value !== undefined ? value : internalValue;
  useEffect(() => {
    if (isListening && transcript) {
      updateValue(transcript);
    }
  }, [transcript, isListening]);
  const updateValue = text => {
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
  return /*#__PURE__*/_jsxs(View, {
    style: [styles.container, disabled && styles.disabled, containerStyle],
    children: [/*#__PURE__*/_jsx(TextInput, {
      ...textInputProps,
      value: currentValue,
      editable: !disabled,
      placeholder: placeholder,
      placeholderTextColor: placeholderTextColor,
      style: [styles.input, inputStyle],
      returnKeyType: "search",
      onChangeText: updateValue,
      onSubmitEditing: handleSubmit,
      accessibilityLabel: "Search"
    }), showClearButton && currentValue.length > 0 && /*#__PURE__*/_jsx(Pressable, {
      accessibilityRole: "button",
      accessibilityLabel: "Clear search",
      disabled: disabled,
      onPress: handleClear,
      style: [styles.iconButton, styles.clearButton],
      children: /*#__PURE__*/_jsx(Text, {
        style: [styles.iconText, clearButtonColor ? {
          color: clearButtonColor
        } : undefined],
        children: "\xD7"
      })
    }), showVoiceButton && /*#__PURE__*/_jsx(Pressable, {
      accessibilityRole: "button",
      accessibilityLabel: isListening ? 'Stop voice search' : 'Start voice search',
      accessibilityState: {
        selected: isListening,
        disabled
      },
      disabled: disabled || !isAvailable && !isListening,
      onPress: handleVoicePress,
      style: [styles.iconButton, styles.voiceButton, isListening && styles.voiceButtonActive, voiceButtonColor ? {
        backgroundColor: voiceButtonColor
      } : undefined, isListening && voiceButtonActiveColor ? {
        backgroundColor: voiceButtonActiveColor
      } : undefined],
      children: isListening ? /*#__PURE__*/_jsx(ActivityIndicator, {
        color: iconColor || '#DC2626'
      }) : /*#__PURE__*/_jsx(Text, {
        style: [styles.iconText, iconColor ? {
          color: iconColor
        } : undefined],
        children: "\uD83C\uDF99"
      })
    }), error ? null : null]
  });
}
export default VoiceSearchBar;
//# sourceMappingURL=VoiceSearchBar.js.map