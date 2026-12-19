import type { CodegenTypes, TurboModule } from 'react-native';
export type SpeechResultEvent = {
    value: string;
    isFinal: boolean;
};
export type SpeechErrorEvent = {
    code: string;
    message: string;
};
export interface Spec extends TurboModule {
    startListening(language: string, interimResults: boolean): Promise<void>;
    stopListening(): void;
    cancelListening(): void;
    isAvailable(): Promise<boolean>;
    requestPermissions(): Promise<boolean>;
    readonly onSpeechStart: CodegenTypes.EventEmitter<void>;
    readonly onSpeechResult: CodegenTypes.EventEmitter<SpeechResultEvent>;
    readonly onSpeechEnd: CodegenTypes.EventEmitter<void>;
    readonly onSpeechError: CodegenTypes.EventEmitter<SpeechErrorEvent>;
}
declare const _default: Spec | null | undefined;
export default _default;
//# sourceMappingURL=NativeVoiceSearchbar.d.ts.map