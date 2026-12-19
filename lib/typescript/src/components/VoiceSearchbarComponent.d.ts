import React from 'react';
import { type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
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
export declare function VoiceSearchbar({ value: controlledValue, onChangeText, onSubmit, onMicPress, onClear, containerStyle, searchIcon, microphoneIcon, clearIcon, listening, placeholder, ...inputProps }: VoiceSearchbarProps): React.JSX.Element;
export default VoiceSearchbar;
//# sourceMappingURL=VoiceSearchbarComponent.d.ts.map