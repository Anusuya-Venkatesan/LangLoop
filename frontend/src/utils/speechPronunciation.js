import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Supported Language to Speech Synthesis Locales & Voice Mapping.
 * Prioritizes regional locales for Indian learners when available (e.g. en-IN, hi-IN, ta-IN, ml-IN),
 * and provides safe base fallbacks.
 */
export const LANGUAGE_LOCALE_MAP = {
  en: {
    iso: "en",
    name: "English",
    preferredLocales: ["en-IN", "en-US", "en-GB", "en"],
    defaultLocale: "en-IN",
  },
  hi: {
    iso: "hi",
    name: "Hindi",
    preferredLocales: ["hi-IN", "hi"],
    defaultLocale: "hi-IN",
  },
  ta: {
    iso: "ta",
    name: "Tamil",
    preferredLocales: ["ta-IN", "ta-LK", "ta"],
    defaultLocale: "ta-IN",
  },
  ml: {
    iso: "ml",
    name: "Malayalam",
    preferredLocales: ["ml-IN", "ml"],
    defaultLocale: "ml-IN",
  },
  te: {
    iso: "te",
    name: "Telugu",
    preferredLocales: ["te-IN", "te"],
    defaultLocale: "te-IN",
  },
  kn: {
    iso: "kn",
    name: "Kannada",
    preferredLocales: ["kn-IN", "kn"],
    defaultLocale: "kn-IN",
  },
  bn: {
    iso: "bn",
    name: "Bengali",
    preferredLocales: ["bn-IN", "bn-BD", "bn"],
    defaultLocale: "bn-IN",
  },
  mr: {
    iso: "mr",
    name: "Marathi",
    preferredLocales: ["mr-IN", "mr"],
    defaultLocale: "mr-IN",
  },
  gu: {
    iso: "gu",
    name: "Gujarati",
    preferredLocales: ["gu-IN", "gu"],
    defaultLocale: "gu-IN",
  },
  fr: {
    iso: "fr",
    name: "French",
    preferredLocales: ["fr-FR", "fr-CA", "fr"],
    defaultLocale: "fr-FR",
  },
  es: {
    iso: "es",
    name: "Spanish",
    preferredLocales: ["es-ES", "es-MX", "es"],
    defaultLocale: "es-ES",
  },
  de: {
    iso: "de",
    name: "German",
    preferredLocales: ["de-DE", "de-AT", "de"],
    defaultLocale: "de-DE",
  },
  it: {
    iso: "it",
    name: "Italian",
    preferredLocales: ["it-IT", "it"],
    defaultLocale: "it-IT",
  },
  ja: {
    iso: "ja",
    name: "Japanese",
    preferredLocales: ["ja-JP", "ja"],
    defaultLocale: "ja-JP",
  },
  ko: {
    iso: "ko",
    name: "Korean",
    preferredLocales: ["ko-KR", "ko"],
    defaultLocale: "ko-KR",
  },
  zh: {
    iso: "zh",
    name: "Chinese",
    preferredLocales: ["zh-CN", "zh-TW", "zh"],
    defaultLocale: "zh-CN",
  },
  ru: {
    iso: "ru",
    name: "Russian",
    preferredLocales: ["ru-RU", "ru"],
    defaultLocale: "ru-RU",
  },
  ar: {
    iso: "ar",
    name: "Arabic",
    preferredLocales: ["ar-SA", "ar-AE", "ar"],
    defaultLocale: "ar-SA",
  },
  pt: {
    iso: "pt",
    name: "Portuguese",
    preferredLocales: ["pt-PT", "pt-BR", "pt"],
    defaultLocale: "pt-PT",
  },
};

/**
 * Normalizes any language string (ISO code, full English name, or native name)
 * to its standard base ISO code (e.g. "en", "hi", "ta", "ml").
 */
export const normalizeLanguageCode = (codeOrName) => {
  if (!codeOrName) return "en";
  const s = String(codeOrName).trim().toLowerCase();

  if (s === "en" || s === "eng" || s === "english") return "en";
  if (s === "hi" || s === "hin" || s === "hindi" || s === "हिंदी" || s === "हिन्दी") return "hi";
  if (s === "ta" || s === "tam" || s === "tamil" || s === "தமிழ்") return "ta";
  if (s === "ml" || s === "mal" || s === "malayalam" || s === "മലയാളം") return "ml";
  if (s === "te" || s === "tel" || s === "telugu" || s === "తెలుగు") return "te";
  if (s === "kn" || s === "kan" || s === "kannada" || s === "ಕನ್ನಡ") return "kn";
  if (s === "bn" || s === "ben" || s === "bengali" || s === "বাংলা") return "bn";
  if (s === "mr" || s === "mar" || s === "marathi" || s === "मराठी") return "mr";
  if (s === "gu" || s === "guj" || s === "gujarati" || s === "ગુજરાતી") return "gu";
  if (s === "fr" || s === "fra" || s === "fre" || s === "french" || s === "français") return "fr";
  if (s === "es" || s === "spa" || s === "spanish" || s === "español") return "es";
  if (s === "de" || s === "ger" || s === "deu" || s === "german" || s === "deutsch") return "de";
  if (s === "it" || s === "ita" || s === "italian" || s === "italiano") return "it";
  if (s === "ja" || s === "jpn" || s === "japanese" || s === "日本語") return "ja";
  if (s === "ko" || s === "kor" || s === "korean" || s === "한국어") return "ko";
  if (s === "zh" || s === "zho" || s === "chi" || s === "chinese" || s === "中文") return "zh";
  if (s === "ru" || s === "rus" || s === "russian" || s === "русский") return "ru";
  if (s === "ar" || s === "ara" || s === "arabic" || s === "العربية") return "ar";
  if (s === "pt" || s === "por" || s === "portuguese" || s === "português") return "pt";

  // Handle BCP-47 tags like "hi-IN", "en_US", "ta-LK"
  const clean = s.split(/[-_]/)[0];
  if (clean.length >= 2 && clean.length <= 3) {
    return clean;
  }

  return s;
};

/**
 * Returns metadata (isoCode, languageName, preferredLocales, defaultLocale)
 * for speech synthesis based on code or name.
 */
export const getLanguageDetails = (codeOrName, customName = "") => {
  const base = normalizeLanguageCode(codeOrName);
  const known = LANGUAGE_LOCALE_MAP[base];
  if (known) {
    return {
      isoCode: known.iso,
      baseCode: base,
      languageName: customName || known.name,
      preferredLocales: known.preferredLocales,
      defaultLocale: known.defaultLocale,
    };
  }

  const safeIso = (base || "en").slice(0, 3);
  const safeLocale = safeIso.length === 2 ? `${safeIso}-${safeIso.toUpperCase()}` : safeIso;
  return {
    isoCode: safeIso,
    baseCode: safeIso,
    languageName: customName || codeOrName || "Language",
    preferredLocales: [safeLocale, safeIso],
    defaultLocale: safeLocale,
  };
};

/**
 * Resolves the actual learning language details for the current context.
 * Strict priority order:
 * 1. Deck's explicit LanguageTrack / deck.language / deck.languageTrack (Deck language always respected)
 * 2. Card-level deck LanguageTrack or card.languageName
 * 3. Selected Learning Language from current state / localStorage (langloop_current_learning_language)
 * 4. Fallback trackInfo
 * 5. Default: English
 */
export const resolveLearningLanguage = ({
  card = null,
  deck = null,
  trackInfo = null,
  currentLearningLanguage = "",
} = {}) => {
  // 1. Deck's explicit LanguageTrack
  const deckTrack = deck?.language || deck?.languageTrack;
  const deckIso = deckTrack?.isoCode;
  const deckName =
    deckTrack?.languageName ||
    deckTrack?.name ||
    deckTrack?.targetLanguage ||
    deck?.languageName;

  if (deckIso || deckName) {
    return getLanguageDetails(deckIso || deckName, deckName);
  }

  // 2. Card's associated deck or card language
  const c = card?.card || card;
  const cardDeckTrack = c?.deck?.language || c?.deck?.languageTrack;
  const cardIso = cardDeckTrack?.isoCode;
  const cardDeckName = cardDeckTrack?.languageName || cardDeckTrack?.name;
  const cardLangName = cardDeckName || c?.languageName;

  if (cardIso || cardLangName) {
    return getLanguageDetails(cardIso || cardLangName, cardLangName);
  }

  // 3. User's currently selected learning language
  const explicitCurrent =
    currentLearningLanguage ||
    (typeof localStorage !== "undefined"
      ? localStorage.getItem("langloop_current_learning_language") ||
        localStorage.getItem("langloop_learning_language")
      : "") ||
    "";

  if (explicitCurrent && explicitCurrent.trim()) {
    return getLanguageDetails(explicitCurrent.trim(), explicitCurrent.trim());
  }

  // 4. Track info fallback
  if (trackInfo?.isoCode || trackInfo?.language) {
    return getLanguageDetails(trackInfo.isoCode || trackInfo.language, trackInfo.language);
  }

  // 5. Default
  return getLanguageDetails("en", "English");
};

/**
 * Detects the dominant writing script of a given text.
 * Prioritizes Indic and other non-Latin scripts so that strings with
 * transliterations or annotations (e.g. "नमस्ते (Namaste)") are correctly
 * recognized as the primary script (Devanagari).
 */
export const detectScript = (text) => {
  if (!text || typeof text !== "string") return null;

  let devanagariCount = 0;
  let tamilCount = 0;
  let malayalamCount = 0;
  let teluguCount = 0;
  let kannadaCount = 0;
  let bengaliCount = 0;
  let gujaratiCount = 0;
  let arabicCount = 0;
  let cyrillicCount = 0;
  let japaneseCount = 0;
  let koreanCount = 0;
  let chineseCount = 0;
  let latinCount = 0;

  for (let i = 0; i < text.length; i++) {
    const cp = text.codePointAt(i);
    if (cp > 0xffff) {
      i++;
    }

    // Devanagari (Hindi, Marathi, Sanskrit, Nepali)
    if ((cp >= 0x0900 && cp <= 0x097f) || (cp >= 0xa8e0 && cp <= 0xa8ff)) {
      devanagariCount++;
    }
    // Tamil
    else if (cp >= 0x0b80 && cp <= 0x0bff) {
      tamilCount++;
    }
    // Malayalam
    else if (cp >= 0x0d00 && cp <= 0x0d7f) {
      malayalamCount++;
    }
    // Telugu
    else if (cp >= 0x0c00 && cp <= 0x0c7f) {
      teluguCount++;
    }
    // Kannada
    else if (cp >= 0x0c80 && cp <= 0x0cff) {
      kannadaCount++;
    }
    // Bengali / Assamese
    else if (cp >= 0x0980 && cp <= 0x09ff) {
      bengaliCount++;
    }
    // Gujarati
    else if (cp >= 0x0a80 && cp <= 0x0aff) {
      gujaratiCount++;
    }
    // Arabic
    else if (
      (cp >= 0x0600 && cp <= 0x06ff) ||
      (cp >= 0x0750 && cp <= 0x077f) ||
      (cp >= 0x08a0 && cp <= 0x08ff)
    ) {
      arabicCount++;
    }
    // Cyrillic (Russian, etc.)
    else if ((cp >= 0x0400 && cp <= 0x04ff) || (cp >= 0x0500 && cp <= 0x052f)) {
      cyrillicCount++;
    }
    // Japanese Kana (Hiragana & Katakana)
    else if ((cp >= 0x3040 && cp <= 0x309f) || (cp >= 0x30a0 && cp <= 0x30ff)) {
      japaneseCount++;
    }
    // Korean Hangul
    else if (
      (cp >= 0xac00 && cp <= 0xd7af) ||
      (cp >= 0x1100 && cp <= 0x11ff) ||
      (cp >= 0x3130 && cp <= 0x318f)
    ) {
      koreanCount++;
    }
    // Chinese Han / CJK Ideographs
    else if (cp >= 0x4e00 && cp <= 0x9fff) {
      chineseCount++;
    }
    // Latin letters
    else if (
      (cp >= 0x0041 && cp <= 0x005a) ||
      (cp >= 0x0061 && cp <= 0x007a) ||
      (cp >= 0x00c0 && cp <= 0x024f)
    ) {
      latinCount++;
    }
  }

  const nonLatin = [
    { script: "devanagari", count: devanagariCount },
    { script: "tamil", count: tamilCount },
    { script: "malayalam", count: malayalamCount },
    { script: "telugu", count: teluguCount },
    { script: "kannada", count: kannadaCount },
    { script: "bengali", count: bengaliCount },
    { script: "gujarati", count: gujaratiCount },
    { script: "arabic", count: arabicCount },
    { script: "cyrillic", count: cyrillicCount },
    { script: "japanese", count: japaneseCount },
    { script: "korean", count: koreanCount },
    { script: "chinese", count: chineseCount },
  ].filter((item) => item.count > 0);

  if (nonLatin.length > 0) {
    nonLatin.sort((a, b) => b.count - a.count);
    return nonLatin[0].script;
  }

  if (latinCount > 0) {
    return "latin";
  }

  return null;
};

/**
 * Resolves language details for speech synthesis based on:
 * 1. Content writing script (Devanagari -> Hindi/Marathi, Tamil -> Tamil, Malayalam -> Malayalam, etc.)
 * 2. Deck / Card LanguageTrack metadata
 * 3. Content role (front/question vs back/answer vs example)
 * 4. Learner's active learning language
 *
 * Ensures learning language is spoken with learning voice, and translations are spoken with translation voice.
 * Completely immune to UI language tampering.
 */
export const resolveContentLanguage = ({
  text = "",
  role = "front",
  card = null,
  deck = null,
  trackInfo = null,
  currentLearningLanguage = "",
  userNativeLanguage = "",
} = {}) => {
  const script = detectScript(text);

  if (script === "devanagari") {
    // Check if deck is explicitly Marathi
    const deckTrack = deck?.language || deck?.languageTrack;
    const deckIso = (deckTrack?.isoCode || "").toLowerCase();
    const deckName = (deckTrack?.languageName || deckTrack?.name || "").toLowerCase();
    if (deckIso === "mr" || deckName.includes("marathi")) {
      return getLanguageDetails("mr", "Marathi");
    }
    return getLanguageDetails("hi", "Hindi");
  }

  if (script === "tamil") {
    return getLanguageDetails("ta", "Tamil");
  }

  if (script === "malayalam") {
    return getLanguageDetails("ml", "Malayalam");
  }

  if (script === "telugu") {
    return getLanguageDetails("te", "Telugu");
  }

  if (script === "kannada") {
    return getLanguageDetails("kn", "Kannada");
  }

  if (script === "bengali") {
    return getLanguageDetails("bn", "Bengali");
  }

  if (script === "gujarati") {
    return getLanguageDetails("gu", "Gujarati");
  }

  if (script === "arabic") {
    return getLanguageDetails("ar", "Arabic");
  }

  if (script === "cyrillic") {
    return getLanguageDetails("ru", "Russian");
  }

  if (script === "japanese") {
    return getLanguageDetails("ja", "Japanese");
  }

  if (script === "korean") {
    return getLanguageDetails("ko", "Korean");
  }

  if (script === "chinese") {
    return getLanguageDetails("zh", "Chinese");
  }

  if (script === "latin") {
    const targetLang = resolveLearningLanguage({
      card,
      deck,
      trackInfo,
      currentLearningLanguage,
    });
    const targetIso = (targetLang?.isoCode || "en").toLowerCase();

    // If deck target is an Indic/non-Latin language, Latin text is in English (e.g. "Hello")
    const nonLatinIsos = ["hi", "ta", "ml", "te", "kn", "bn", "mr", "gu", "ar", "ru", "ja", "ko", "zh"];
    if (nonLatinIsos.includes(targetIso)) {
      return getLanguageDetails("en", "English");
    }

    // If deck target is English
    if (targetIso === "en") {
      return getLanguageDetails("en", "English");
    }

    // If deck target is another Latin-script language (French, Spanish, German, etc.)
    if (role === "back" || role === "answer") {
      if (userNativeLanguage && userNativeLanguage !== targetIso) {
        return getLanguageDetails(userNativeLanguage);
      }
      return getLanguageDetails("en", "English");
    }

    return targetLang;
  }

  // Fallback if no script is detected
  return resolveLearningLanguage({
    card,
    deck,
    trackInfo,
    currentLearningLanguage,
  });
};

/**
 * Finds a matching voice from available browser voices for the target language.
 * Follows matching priority:
 * 1. Exact locale match (e.g. 'hi-IN' or 'en-IN')
 * 2. Prefix locale match (e.g. starts with 'hi-IN')
 * 3. Base language match (e.g. starts with 'hi-' or 'hi_' or 'hi')
 * 4. Voice name containing language name (e.g. 'Google हिन्दी' or 'Hindi')
 */
export const findMatchingVoice = (
  voices,
  isoCode,
  preferredLocales = [],
  languageName = ""
) => {
  if (!Array.isArray(voices) || voices.length === 0) {
    return null;
  }

  const normIso = (isoCode || "").toLowerCase().trim();
  const normName = (languageName || "").toLowerCase().trim();
  const normLocales = preferredLocales.map((l) => l.toLowerCase().replace("_", "-"));

  // 1. Exact match with preferred locales in priority order
  for (const loc of normLocales) {
    const match = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase().replace("_", "-");
      return vLang === loc;
    });
    if (match) return match;
  }

  // 2. Prefix match on preferred locales
  for (const loc of normLocales) {
    const match = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase().replace("_", "-");
      return vLang.startsWith(loc);
    });
    if (match) return match;
  }

  // 3. Base ISO language code match (e.g. "hi-", "hi_", or "hi")
  if (normIso) {
    const match = voices.find((v) => {
      const vLang = (v.lang || "").toLowerCase().replace("_", "-");
      return (
        vLang === normIso ||
        vLang.startsWith(normIso + "-") ||
        vLang.startsWith(normIso + "_")
      );
    });
    if (match) return match;
  }

  // 4. Voice name containing language name
  if (normName) {
    const match = voices.find((v) => {
      const vName = (v.name || "").toLowerCase();
      return vName.includes(normName);
    });
    if (match) return match;
  }

  return null;
};

/**
 * Asynchronously waits for browser voices if initially empty (e.g. Chrome on startup).
 */
export const loadVoicesAsync = () => {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }

    const current = window.speechSynthesis.getVoices();
    if (current && current.length > 0) {
      resolve(current);
      return;
    }

    const timer = setTimeout(() => {
      resolve(window.speechSynthesis.getVoices() || []);
    }, 350);

    const onVoicesChanged = () => {
      clearTimeout(timer);
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(window.speechSynthesis.getVoices() || []);
    };

    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged, { once: true });
  });
};

/**
 * Reusable React Hook for Learning-Language Speech Synthesis.
 * - Single utterance control: stops previous audio before starting new audio.
 * - Toggle support: clicking the same item while playing stops speech.
 * - Unmount cleanup: stops audio when unmounting or navigating.
 * - Voice availability checks: provides friendly message if voice is missing on device.
 * - NO autoplay on render: speech only starts upon explicit user interaction.
 */
export const useSpeechPronunciation = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingText, setSpeakingText] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [errorText, setErrorText] = useState("");
  const activeUtteranceRef = useRef(null);

  // Stop any active speech immediately
  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    activeUtteranceRef.current = null;
    setIsSpeaking(false);
    setSpeakingText("");
  }, []);

  const clearError = useCallback(() => {
    setVoiceError("");
    setErrorText("");
  }, []);

  // Primary speak action
  const speak = useCallback(
    async (text, langDetailsInput) => {
      if (!text || typeof text !== "string" || !text.trim()) return;

      const trimmed = text.trim();

      // If user clicks the same text currently speaking, stop it (toggle behavior)
      if (isSpeaking && speakingText === trimmed) {
        stop();
        return;
      }

      // Stop previous utterance
      stop();
      clearError();

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setErrorText(trimmed);
        setVoiceError("Speech synthesis is not supported on this browser/device.");
        return;
      }

      // Load voices if not already cached
      let voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) {
        voices = await loadVoicesAsync();
      }

      // Resolve language details
      const langDetails =
        typeof langDetailsInput === "object" && langDetailsInput !== null
          ? langDetailsInput
          : getLanguageDetails(langDetailsInput || "en");

      const { languageName, preferredLocales, defaultLocale, isoCode } = langDetails;

      // Check device voice availability
      let matchingVoice = null;
      if (voices && voices.length > 0) {
        matchingVoice = findMatchingVoice(
          voices,
          isoCode,
          preferredLocales,
          languageName
        );

        if (!matchingVoice) {
          // No voice matching this learning language exists on this device
          setErrorText(trimmed);
          setVoiceError(
            `Pronunciation voice is not available on this device. Please install a ${languageName} language voice to hear pronunciation.`
          );
          return;
        }
      }

      try {
        const utterance = new SpeechSynthesisUtterance(trimmed);

        if (matchingVoice) {
          utterance.voice = matchingVoice;
          utterance.lang = matchingVoice.lang;
        } else {
          utterance.lang = defaultLocale || preferredLocales[0] || "en-US";
        }

        utterance.rate = 0.9;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setSpeakingText(trimmed);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setSpeakingText("");
          activeUtteranceRef.current = null;
        };

        utterance.onerror = (event) => {
          setIsSpeaking(false);
          setSpeakingText("");
          activeUtteranceRef.current = null;
          // Canceled or interrupted is expected when user toggles or navigates
          if (event?.error === "canceled" || event?.error === "interrupted") {
            return;
          }
          setErrorText(trimmed);
          setVoiceError("Unable to play pronunciation. Please try again.");
        };

        activeUtteranceRef.current = utterance;
        setIsSpeaking(true);
        setSpeakingText(trimmed);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        setIsSpeaking(false);
        setSpeakingText("");
        activeUtteranceRef.current = null;
        setErrorText(trimmed);
        setVoiceError("Unable to play pronunciation. Please try again.");
      }
    },
    [isSpeaking, speakingText, stop, clearError]
  );

  // Stop on component unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSpeaking,
    speakingText,
    voiceError,
    errorText,
    speak,
    stop,
    clearError,
    setVoiceError,
  };
};

export default useSpeechPronunciation;
