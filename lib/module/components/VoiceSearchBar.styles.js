"use strict";

import { StyleSheet } from 'react-native';
export const styles = StyleSheet.create({
  container: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF'
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 8,
    paddingHorizontal: 8,
    color: '#111827',
    fontSize: 16
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    marginLeft: 6
  },
  voiceButton: {
    backgroundColor: '#EEF2FF'
  },
  voiceButtonActive: {
    backgroundColor: '#FEE2E2'
  },
  clearButton: {
    backgroundColor: '#F3F4F6'
  },
  iconText: {
    fontSize: 19,
    color: '#374151'
  },
  voiceIconActive: {
    color: '#DC2626'
  },
  disabled: {
    opacity: 0.5
  }
});
//# sourceMappingURL=VoiceSearchBar.styles.js.map