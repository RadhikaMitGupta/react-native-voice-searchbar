import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native';
export type SpeechResult = {
    value: string;
    isFinal: boolean;
};
export type SpeechError = {
    code: string;
    message: string;
};
export type VoiceSearchBarProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    language?: string;
    autoStart?: boolean;
    disabled?: boolean;
    showVoiceButton?: boolean;
    showClearButton?: boolean;
    continuous?: boolean;
    interimResults?: boolean;
    onChangeText?: (text: string) => void;
    onSubmit?: (text: string) => void;
    onSpeechStart?: () => void;
    onSpeechResult?: (result: SpeechResult) => void;
    onSpeechEnd?: () => void;
    onSpeechError?: (error: SpeechError) => void;
    containerStyle?: StyleProp<ViewStyle>;
    inputStyle?: StyleProp<TextStyle>;
    placeholderTextColor?: string;
    voiceButtonColor?: string;
    voiceButtonActiveColor?: string;
    iconColor?: string;
    clearButtonColor?: string;
    textInputProps?: Omit<TextInputProps, 'value' | 'defaultValue' | 'placeholder' | 'onChangeText' | 'style'>;
};
export type UseVoiceSearchOptions = {
    language?: string;
    interimResults?: boolean;
    onResult?: (result: SpeechResult) => void;
    onError?: (error: SpeechError) => void;
    onStart?: () => void;
    onEnd?: () => void;
};
export type UseVoiceSearchReturn = {
    isListening: boolean;
    isAvailable: boolean;
    transcript: string;
    error: SpeechError | null;
    startListening: () => Promise<void>;
    stopListening: () => void;
    cancelListening: () => void;
    requestPermissions: () => Promise<boolean>;
};
//# sourceMappingURL=index.d.ts.map