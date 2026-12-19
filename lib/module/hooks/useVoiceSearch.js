"use strict";

import { useCallback, useEffect, useRef, useState } from 'react';
import NativeVoiceSearchbar from "../NativeVoiceSearchbar.js";
export function useVoiceSearch(options = {}) {
  const {
    language = 'en-IN',
    interimResults = true,
    onResult,
    onError,
    onStart,
    onEnd
  } = options;
  const [isListening, setIsListening] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const callbacks = useRef({
    onResult,
    onError,
    onStart,
    onEnd
  });
  useEffect(() => {
    callbacks.current = {
      onResult,
      onError,
      onStart,
      onEnd
    };
  }, [onResult, onError, onStart, onEnd]);
  useEffect(() => {
    if (!NativeVoiceSearchbar) {
      setIsAvailable(false);
      return;
    }
    const subscriptions = [NativeVoiceSearchbar.onSpeechStart(() => {
      setIsListening(true);
      callbacks.current.onStart?.();
    }), NativeVoiceSearchbar.onSpeechResult(event => {
      setTranscript(event.value);
      callbacks.current.onResult?.(event);
    }), NativeVoiceSearchbar.onSpeechEnd(() => {
      setIsListening(false);
      callbacks.current.onEnd?.();
    }), NativeVoiceSearchbar.onSpeechError(event => {
      setError(event);
      setIsListening(false);
      callbacks.current.onError?.(event);
    })];
    NativeVoiceSearchbar.isAvailable().then(setIsAvailable).catch(() => setIsAvailable(false));
    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
  }, []);
  const requestPermissions = useCallback(async () => {
    if (!NativeVoiceSearchbar) {
      return false;
    }
    try {
      return await NativeVoiceSearchbar.requestPermissions();
    } catch {
      return false;
    }
  }, []);
  const startListening = useCallback(async () => {
    if (!NativeVoiceSearchbar) {
      const nativeError = {
        code: 'NATIVE_MODULE_UNAVAILABLE',
        message: 'VoiceSearchbar native module is not linked.'
      };
      setError(nativeError);
      callbacks.current.onError?.(nativeError);
      return;
    }
    try {
      setError(null);
      setTranscript('');
      const granted = await requestPermissions();
      if (!granted) {
        const permissionError = {
          code: 'PERMISSION_DENIED',
          message: 'Microphone or speech recognition permission was denied.'
        };
        setError(permissionError);
        callbacks.current.onError?.(permissionError);
        return;
      }
      await NativeVoiceSearchbar.startListening(language, interimResults);
    } catch (exception) {
      const nativeError = {
        code: 'START_FAILED',
        message: exception instanceof Error ? exception.message : 'Unable to start speech recognition.'
      };
      setError(nativeError);
      setIsListening(false);
      callbacks.current.onError?.(nativeError);
    }
  }, [language, interimResults, requestPermissions]);
  const stopListening = useCallback(() => {
    NativeVoiceSearchbar?.stopListening();
  }, []);
  const cancelListening = useCallback(() => {
    NativeVoiceSearchbar?.cancelListening();
    setIsListening(false);
  }, []);
  return {
    isListening,
    isAvailable,
    transcript,
    error,
    startListening,
    stopListening,
    cancelListening,
    requestPermissions
  };
}
//# sourceMappingURL=useVoiceSearch.js.map