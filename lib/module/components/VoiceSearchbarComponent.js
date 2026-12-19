"use strict";

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** A styled, accessible search input with clear and microphone action buttons. */
export function VoiceSearchbar({
  value: controlledValue,
  onChangeText,
  onSubmit,
  onMicPress,
  onClear,
  containerStyle,
  searchIcon,
  microphoneIcon,
  clearIcon,
  listening = false,
  placeholder = 'Search',
  ...inputProps
}) {
  const [uncontrolledValue, setUncontrolledValue] = useState('');
  const value = controlledValue ?? uncontrolledValue;
  const updateValue = text => {
    if (controlledValue === undefined) setUncontrolledValue(text);
    onChangeText?.(text);
  };
  const clear = () => {
    updateValue('');
    onClear?.();
  };
  return /*#__PURE__*/_jsxs(View, {
    style: [styles.container, containerStyle],
    children: [/*#__PURE__*/_jsx(View, {
      accessible: false,
      style: styles.searchIcon,
      children: searchIcon ?? /*#__PURE__*/_jsx(Text, {
        style: styles.iconText,
        children: "\u2315"
      })
    }), /*#__PURE__*/_jsx(TextInput, {
      ...inputProps,
      accessibilityLabel: inputProps.accessibilityLabel ?? 'Search',
      placeholder: placeholder,
      returnKeyType: inputProps.returnKeyType ?? 'search',
      style: [styles.input, inputProps.style],
      value: value,
      onChangeText: updateValue,
      onSubmitEditing: event => {
        inputProps.onSubmitEditing?.(event);
        onSubmit?.(value);
      }
    }), value.length > 0 && /*#__PURE__*/_jsx(Pressable, {
      accessibilityRole: "button",
      accessibilityLabel: "Clear search",
      hitSlop: 8,
      onPress: clear,
      style: styles.action,
      children: clearIcon ?? /*#__PURE__*/_jsx(Text, {
        style: styles.iconText,
        children: "\xD7"
      })
    }), onMicPress && /*#__PURE__*/_jsx(Pressable, {
      accessibilityRole: "button",
      accessibilityLabel: listening ? 'Stop voice search' : 'Start voice search',
      accessibilityState: {
        selected: listening
      },
      hitSlop: 8,
      onPress: onMicPress,
      style: [styles.action, listening && styles.listening],
      children: microphoneIcon ?? /*#__PURE__*/_jsx(Text, {
        style: styles.iconText,
        children: listening ? '◉' : '🎙'
      })
    })]
  });
}
const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#C9CDD4',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12
  },
  searchIcon: {
    marginRight: 8
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
    color: '#17191C',
    fontSize: 16
  },
  action: {
    minWidth: 32,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4
  },
  iconText: {
    color: '#5C626B',
    fontSize: 20
  },
  listening: {
    backgroundColor: '#FDE8E7',
    borderRadius: 20
  }
});
export default VoiceSearchbar;
//# sourceMappingURL=VoiceSearchbarComponent.js.map