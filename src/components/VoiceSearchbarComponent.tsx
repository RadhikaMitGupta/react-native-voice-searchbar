import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

export type VoiceSearchbarProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  /** Current search text. Omit to let the component manage its own value. */
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (text: string) => void;
  /** Called when the microphone control is pressed. Connect this to a speech recognition library. */
  onMicPress?: () => void;
  onClear?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  searchIcon?: React.ReactNode;
  microphoneIcon?: React.ReactNode;
  clearIcon?: React.ReactNode;
  /** Shows a listening indicator and changes the microphone accessibility label. */
  listening?: boolean;
};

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
}: VoiceSearchbarProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState('');
  const value = controlledValue ?? uncontrolledValue;

  const updateValue = (text: string) => {
    if (controlledValue === undefined) setUncontrolledValue(text);
    onChangeText?.(text);
  };

  const clear = () => {
    updateValue('');
    onClear?.();
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View accessible={false} style={styles.searchIcon}>
        {searchIcon ?? <Text style={styles.iconText}>⌕</Text>}
      </View>
      <TextInput
        {...inputProps}
        accessibilityLabel={inputProps.accessibilityLabel ?? 'Search'}
        placeholder={placeholder}
        returnKeyType={inputProps.returnKeyType ?? 'search'}
        style={[styles.input, inputProps.style]}
        value={value}
        onChangeText={updateValue}
        onSubmitEditing={(event) => {
          inputProps.onSubmitEditing?.(event);
          onSubmit?.(value);
        }}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={clear}
          style={styles.action}
        >
          {clearIcon ?? <Text style={styles.iconText}>×</Text>}
        </Pressable>
      )}
      {onMicPress && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? 'Stop voice search' : 'Start voice search'}
          accessibilityState={{ selected: listening }}
          hitSlop={8}
          onPress={onMicPress}
          style={[styles.action, listening && styles.listening]}
        >
          {microphoneIcon ?? <Text style={styles.iconText}>{listening ? '◉' : '🎙'}</Text>}
        </Pressable>
      )}
    </View>
  );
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
    paddingHorizontal: 12,
  },
  searchIcon: { marginRight: 8 },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, color: '#17191C', fontSize: 16 },
  action: { minWidth: 32, minHeight: 40, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  iconText: { color: '#5C626B', fontSize: 20 },
  listening: { backgroundColor: '#FDE8E7', borderRadius: 20 },
});

export default VoiceSearchbar;

