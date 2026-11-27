/**
 * Indic Speech Synthesis Helper for Delivery Copilot Mobile App (Expo).
 * Automatically maps language BCP-47 codes to native Indic voices on Android devices.
 */
import * as Speech from 'expo-speech';

export type IndicLanguageCode = 'ta-IN' | 'hi-IN' | 'te-IN' | 'ml-IN' | 'en-IN';

export interface IndicVoiceConfig {
  code: IndicLanguageCode;
  displayName: string;
  nativeLabel: string;
  currencyPrefix: string;
}

export const INDIC_SUPPORTED_LANGUAGES: Record<IndicLanguageCode, IndicVoiceConfig> = {
  'ta-IN': {
    code: 'ta-IN',
    displayName: 'Tamil',
    nativeLabel: 'தமிழ்',
    currencyPrefix: 'ரூபாய்',
  },
  'hi-IN': {
    code: 'hi-IN',
    displayName: 'Hindi',
    nativeLabel: 'हिन्दी',
    currencyPrefix: 'रुपये',
  },
  'te-IN': {
    code: 'te-IN',
    displayName: 'Telugu',
    nativeLabel: 'తెలుగు',
    currencyPrefix: 'రూపాయలు',
  },
  'ml-IN': {
    code: 'ml-IN',
    displayName: 'Malayalam',
    nativeLabel: 'മലയാളം',
    currencyPrefix: 'രൂപ',
  },
  'en-IN': {
    code: 'en-IN',
    displayName: 'English (India)',
    nativeLabel: 'English (IN)',
    currencyPrefix: 'Rupees',
  },
};

/**
 * Speaks text using Expo Speech engine with optimal rate and pitch for in-vehicle driving conditions.
 */
export async function speakIndicText(
  text: string,
  lang: IndicLanguageCode = 'ta-IN',
  onFinish?: () => void
): Promise<void> {
  const isSpeaking = await Speech.isSpeakingAsync();
  if (isSpeaking) {
    await Speech.stop();
  }

  Speech.speak(text, {
    language: lang,
    pitch: 1.0,
    rate: 0.95, // Slightly measured cadence for in-vehicle audibility
    onDone: onFinish,
    onError: () => {
      // Fallback to default language if specific Indic locale is absent on host OS
      Speech.speak(text, { language: 'en-IN', onDone: onFinish });
    },
  });
}
