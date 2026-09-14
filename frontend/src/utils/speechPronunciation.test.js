import { renderHook, act } from "@testing-library/react";
import {
  normalizeLanguageCode,
  getLanguageDetails,
  resolveLearningLanguage,
  findMatchingVoice,
  useSpeechPronunciation,
} from "./speechPronunciation";

describe("speechPronunciation utility & hook", () => {
  describe("normalizeLanguageCode & getLanguageDetails", () => {
    test("maps English to en and preferred locales", () => {
      expect(normalizeLanguageCode("English")).toBe("en");
      expect(normalizeLanguageCode("en")).toBe("en");
      const details = getLanguageDetails("English");
      expect(details.isoCode).toBe("en");
      expect(details.defaultLocale).toBe("en-IN");
      expect(details.preferredLocales).toContain("en-IN");
      expect(details.preferredLocales).toContain("en-US");
    });

    test("maps Hindi to hi and preferred locales", () => {
      expect(normalizeLanguageCode("Hindi")).toBe("hi");
      expect(normalizeLanguageCode("hi")).toBe("hi");
      expect(normalizeLanguageCode("हिंदी")).toBe("hi");
      const details = getLanguageDetails("Hindi");
      expect(details.isoCode).toBe("hi");
      expect(details.defaultLocale).toBe("hi-IN");
      expect(details.preferredLocales).toContain("hi-IN");
    });

    test("maps Tamil to ta and preferred locales", () => {
      expect(normalizeLanguageCode("Tamil")).toBe("ta");
      expect(normalizeLanguageCode("ta")).toBe("ta");
      expect(normalizeLanguageCode("தமிழ்")).toBe("ta");
      const details = getLanguageDetails("Tamil");
      expect(details.isoCode).toBe("ta");
      expect(details.defaultLocale).toBe("ta-IN");
      expect(details.preferredLocales).toContain("ta-IN");
    });

    test("maps Malayalam to ml and preferred locales", () => {
      expect(normalizeLanguageCode("Malayalam")).toBe("ml");
      expect(normalizeLanguageCode("ml")).toBe("ml");
      expect(normalizeLanguageCode("മലയാളം")).toBe("ml");
      const details = getLanguageDetails("Malayalam");
      expect(details.isoCode).toBe("ml");
      expect(details.defaultLocale).toBe("ml-IN");
      expect(details.preferredLocales).toContain("ml-IN");
    });
  });

  describe("resolveLearningLanguage", () => {
    test("respects deck LanguageTrack ISO and name (Priority 1)", () => {
      const deck = {
        id: 10,
        title: "Hindi Basics",
        language: {
          id: 5,
          languageName: "Hindi",
          isoCode: "hi",
        },
      };

      const res = resolveLearningLanguage({
        deck,
        currentLearningLanguage: "Tamil", // UI or user might be Tamil
      });

      expect(res.isoCode).toBe("hi");
      expect(res.languageName).toBe("Hindi");
      expect(res.defaultLocale).toBe("hi-IN");
    });

    test("respects deck LanguageTrack when English deck is studied with Tamil UI", () => {
      const deck = {
        id: 1,
        title: "Admin Test Deck",
        language: {
          id: 1,
          languageName: "English",
          isoCode: "en",
        },
      };

      const res = resolveLearningLanguage({
        deck,
        currentLearningLanguage: "Hindi",
      });

      expect(res.isoCode).toBe("en");
      expect(res.languageName).toBe("English");
    });

    test("respects card deck language if card specifies deck", () => {
      const card = {
        id: 101,
        question: "സുഖമാണോ?",
        deck: {
          id: 3,
          language: {
            languageName: "Malayalam",
            isoCode: "ml",
          },
        },
      };

      const res = resolveLearningLanguage({ card });
      expect(res.isoCode).toBe("ml");
      expect(res.languageName).toBe("Malayalam");
      expect(res.defaultLocale).toBe("ml-IN");
    });

    test("falls back to currentLearningLanguage when no deck track is attached", () => {
      const res = resolveLearningLanguage({
        currentLearningLanguage: "Hindi",
      });
      expect(res.isoCode).toBe("hi");
      expect(res.languageName).toBe("Hindi");
    });
  });

  describe("findMatchingVoice", () => {
    const mockVoices = [
      { name: "Microsoft David - English (United States)", lang: "en-US" },
      { name: "Google हिन्दी", lang: "hi-IN" },
      { name: "Google தமிழ்", lang: "ta-IN" },
      { name: "Google മലയാളം", lang: "ml-IN" },
      { name: "Microsoft Heera - English (India)", lang: "en-IN" },
    ];

    test("finds exact Indian English voice when available", () => {
      const match = findMatchingVoice(mockVoices, "en", ["en-IN", "en-US"], "English");
      expect(match).toBeDefined();
      expect(match.lang).toBe("en-IN");
    });

    test("finds Hindi voice for Hindi language", () => {
      const match = findMatchingVoice(mockVoices, "hi", ["hi-IN", "hi"], "Hindi");
      expect(match).toBeDefined();
      expect(match.lang).toBe("hi-IN");
      expect(match.name).toContain("हिन्दी");
    });

    test("finds Tamil voice for Tamil language", () => {
      const match = findMatchingVoice(mockVoices, "ta", ["ta-IN", "ta"], "Tamil");
      expect(match).toBeDefined();
      expect(match.lang).toBe("ta-IN");
    });

    test("finds Malayalam voice for Malayalam language", () => {
      const match = findMatchingVoice(mockVoices, "ml", ["ml-IN", "ml"], "Malayalam");
      expect(match).toBeDefined();
      expect(match.lang).toBe("ml-IN");
    });

    test("returns null if language voice is not present in available voices", () => {
      const match = findMatchingVoice(mockVoices, "de", ["de-DE", "de"], "German");
      expect(match).toBeNull();
    });
  });

  describe("useSpeechPronunciation hook", () => {
    let originalSpeechSynthesis;
    let mockSpeak;
    let mockCancel;
    let mockGetVoices;

    beforeEach(() => {
      mockSpeak = jest.fn();
      mockCancel = jest.fn();
      mockGetVoices = jest.fn().mockReturnValue([
        { name: "Google US English", lang: "en-US" },
        { name: "Google हिन्दी", lang: "hi-IN" },
      ]);

      originalSpeechSynthesis = window.speechSynthesis;
      window.speechSynthesis = {
        speak: mockSpeak,
        cancel: mockCancel,
        getVoices: mockGetVoices,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      };

      global.SpeechSynthesisUtterance = jest.fn().mockImplementation((text) => ({
        text,
        lang: "",
        voice: null,
        rate: 1,
        onstart: null,
        onend: null,
        onerror: null,
      }));
    });

    afterEach(() => {
      window.speechSynthesis = originalSpeechSynthesis;
    });

    test("speaks with matching voice when available", async () => {
      const { result } = renderHook(() => useSpeechPronunciation());

      await act(async () => {
        await result.current.speak("How are you?", {
          isoCode: "en",
          languageName: "English",
          preferredLocales: ["en-US"],
          defaultLocale: "en-US",
        });
      });

      expect(mockCancel).toHaveBeenCalled();
      expect(mockSpeak).toHaveBeenCalledTimes(1);
      expect(result.current.isSpeaking).toBe(true);
      expect(result.current.speakingText).toBe("How are you?");
      expect(result.current.voiceError).toBe("");
    });

    test("clicking while speaking the same text stops speech (toggle behavior)", async () => {
      const { result } = renderHook(() => useSpeechPronunciation());

      await act(async () => {
        await result.current.speak("How are you?", {
          isoCode: "en",
          languageName: "English",
          preferredLocales: ["en-US"],
          defaultLocale: "en-US",
        });
      });

      expect(result.current.isSpeaking).toBe(true);

      // Second click on same text
      await act(async () => {
        await result.current.speak("How are you?", {
          isoCode: "en",
          languageName: "English",
          preferredLocales: ["en-US"],
          defaultLocale: "en-US",
        });
      });

      expect(mockCancel).toHaveBeenCalledTimes(2);
      expect(result.current.isSpeaking).toBe(false);
      expect(result.current.speakingText).toBe("");
    });

    test("displays clear error when language voice is not available on device without fake playback", async () => {
      const { result } = renderHook(() => useSpeechPronunciation());

      await act(async () => {
        await result.current.speak("வணக்கம்", {
          isoCode: "ta",
          languageName: "Tamil",
          preferredLocales: ["ta-IN"],
          defaultLocale: "ta-IN",
        });
      });

      expect(mockSpeak).not.toHaveBeenCalled();
      expect(result.current.isSpeaking).toBe(false);
      expect(result.current.voiceError).toContain("Pronunciation voice is not available on this device");
      expect(result.current.voiceError).toContain("Tamil");
    });

    test("cancels speech on stop()", () => {
      const { result } = renderHook(() => useSpeechPronunciation());

      act(() => {
        result.current.stop();
      });

      expect(mockCancel).toHaveBeenCalled();
      expect(result.current.isSpeaking).toBe(false);
    });
  });
});
