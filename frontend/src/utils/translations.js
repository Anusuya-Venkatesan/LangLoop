import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

export const isTamilLanguage = (lang) => {
  if (!lang) return false;
  const s = String(lang).trim().toLowerCase();
  return s === "tamil" || s === "ta" || s === "tam";
};

export const getStoredNativeLanguage = () => {
  try {
    const explicit = localStorage.getItem("langloop_native_language");
    if (explicit) return explicit;

    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      if (parsed?.nativeLanguage) return parsed.nativeLanguage;
    }
  } catch (e) {}
  return "English";
};

export const setStoredNativeLanguage = (lang) => {
  try {
    localStorage.setItem("langloop_native_language", lang);
    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      parsed.nativeLanguage = lang;
      localStorage.setItem("user", JSON.stringify(parsed));
    }
  } catch (e) {}
  window.dispatchEvent(new CustomEvent("langloop_language_change", { detail: lang }));
};

export const formatDifficulty = (rawLevel, isTamil) => {
  if (!rawLevel) return "";
  const level = String(rawLevel).toLowerCase();
  if (isTamil) {
    if (level === "beginner") return "தொடக்கநிலை";
    if (level === "intermediate") return "இடைநிலை";
    if (level === "advanced") return "மேம்பட்ட நிலை";
    return rawLevel;
  }
  return level.charAt(0).toUpperCase() + level.slice(1);
};

export const translations = {
  en: {
    // Navbar
    navDashboard: "Dashboard",
    navDecks: "Decks",
    navLanguages: "Languages",
    navStudy: "Study",
    navLogout: "Logout",
    navGreeting: (name) => `Hi, ${name}`,
    navLogin: "Log In",
    navRegister: "Register",

    // Dashboard
    dashWelcome: (name) => `Hello, ${name}!`,
    dashSubtitle: "Welcome back to your language journey.",
    dashTotalDecks: "Total Decks",
    dashTotalFlashcards: "Total Flashcards",
    dashMasteredCards: "Mastered Cards",
    dashDailyStreak: "Daily Streak",
    dashRetentionScore: "Retention Score",
    dashDueCount: "Due for Review",
    dashStartLearning: "Start Learning",
    dashViewMyDecks: "View My Decks",
    dashLessonsInProgress: "Lessons in progress",
    dashLessonsComplete: "Lessons complete",
    dashLessonsUpcoming: "Lessons upcoming",
    dashStudyProgress: "Your Study Progress",
    dashContinueWhere: "Continue where you left off",
    dashViewAllDecks: "View All Decks →",
    dashTracksManaged: "Tracks Managed",
    dashAvgAccuracy: "Avg Accuracy",

    // Decks
    decksTitle: "My Study Decks",
    decksSubtitle: "Create, manage and study your language learning decks.",
    decksCreateBtn: "+ Create New Deck",
    decksStudyNow: "Study Now",
    decksManageCards: "Manage Cards",
    decksEdit: "Edit",
    decksDelete: "Delete",
    decksClone: "Clone",
    decksEmptyTitle: "No Study Decks Yet",
    decksEmptyLead: "No Decks Found",
    decksEmptyDesc: "Create a deck to start learning.",
    decksCreateFirst: "Create Your First Deck",
    decksLoading: "Loading decks...",
    decksErrorTitle: "Unable to Load Decks",
    decksRetry: "Retry",
    decksPublicBadge: "PUBLIC",
    decksPrivateBadge: "PRIVATE",
    decksCardCount: (n) => `${n} ${n === 1 ? "card" : "cards"}`,
    decksLanguageTrackLabel: "Language Track",
    decksLevelLabel: "Level",

    // Language Tracks
    tracksTitle: "Language Tracks",
    tracksSubtitle: "Curated learning pathways created by linguists.",
    tracksBackToDecks: "Back to Decks",
    tracksCreateBtn: "+ Create Language Track",
    tracksCreateFormTitle: "New Language Track",
    tracksViewTrack: "View Track",
    tracksBeginner: "Beginner",
    tracksIntermediate: "Intermediate",
    tracksAdvanced: "Advanced",
    tracksDifficultyLevel: "Difficulty Level",
    tracksIsoCode: "ISO Code",
    tracksIsoLabel: "ISO Code",
    tracksTrackName: "Track Name",
    tracksIsoLanguageCode: "ISO Language Code",
    tracksDescription: "Description",
    tracksCreateTrack: "Create Track",
    tracksCreating: "Creating...",
    tracksCancel: "Cancel",
    tracksEmptyTitle: "No Language Tracks Yet",
    tracksEmptyDesc: "Language tracks will appear here once created by linguists.",
    tracksAssignLinguist: "Assign Linguist",
    tracksAssign: "Assign",
    tracksLinguist: "Linguist:",
    tracksDecksCount: (n) => `${n} ${n === 1 ? "Study Deck" : "Study Decks"}`,

    // Create Deck
    createDeckTitle: "Create New Study Deck",
    editDeckTitle: "Edit Study Deck",
    createDeckSubtitle: "Create a personalized collection of flashcards for your language learning journey.",
    createDeckSec1Title: "Deck Information",
    createDeckSec1Desc: "Basic details about your study collection.",
    createDeckTitleLabel: "Deck Title",
    createDeckTitlePlaceholder: "e.g., Spanish Vocabulary Master",
    createDeckDescLabel: "Description",
    createDeckDescPlaceholder: "Describe what this deck covers, target topics, or learning goals...",
    createDeckSec2Title: "Language & Language Track",
    createDeckSec2Desc: "Select the language and learning track you want to practice.",
    createDeckLangLabel: "Language",
    createDeckLangSelectPrompt: "Select Language",
    createDeckTrackLabel: "Language Track",
    createDeckTrackSelectPrompt: "Select Language Track",
    createDeckChooseLangHint: "Choose a language",
    createDeckChooseTrackHint: "Choose a learning track",
    createDeckSelectedTrack: "Selected Track",
    createDeckSec3Title: "Visibility",
    createDeckSec3Desc: "Choose whether other learners can discover this deck.",
    createDeckMakePublic: "Make this deck public",
    createDeckPublicHint: "Allow other learners to discover and study this deck.",
    createDeckSec4Title: "Flashcards",
    createDeckSec4Desc: "Add vocabulary cards with prompt and answer.",
    createDeckAddCardHeader: "Add a Flashcard",
    createDeckFrontLabel: "Front",
    createDeckFrontPlaceholder: "e.g., Hello / Concept / Word",
    createDeckBackLabel: "Back",
    createDeckBackPlaceholder: "e.g., Translation / Meaning / Answer",
    createDeckAddCardBtn: "+ Add Flashcard",
    createDeckCardsListTitle: "Cards in this Deck",
    createDeckRemoveCard: "Remove",
    createDeckCancelBtn: "Cancel",
    createDeckSubmitBtn: "Create Deck",
    createDeckUpdateBtn: "Update Deck",
    createDeckSubmitting: "Creating...",
    createDeckUpdating: "Saving...",

    // Study
    studySessionTitle: "Study Session",
    studyBackToDecks: "Back to Decks",
    studyFlipCard: "Flip Card",
    studyShowAnswer: "Show Answer",
    studyNext: "Next",
    studyPrevious: "Previous",

    // Deck Details
    detailsManageCards: "Manage Cards",
    detailsAddCardHeader: "Add Flashcard to Deck",
    detailsAddCardBtn: "+ Add to Deck",
  },
  ta: {
    // Navbar
    navDashboard: "டேஷ்போர்டு",
    navDecks: "படிப்புக் தொகுப்புகள்",
    navLanguages: "மொழிகள்",
    navStudy: "படிப்பு",
    navLogout: "வெளியேறு",
    navGreeting: (name) => `வணக்கம், ${name}`,
    navLogin: "உள்நுழைய",
    navRegister: "பதிவு செய்ய",

    // Dashboard
    dashWelcome: (name) => `வணக்கம், ${name}!`,
    dashSubtitle: "உங்கள் மொழிக் கற்றல் பயணத்திற்கு மீண்டும் வரவேற்கிறோம்.",
    dashTotalDecks: "மொத்த தொகுப்புகள்",
    dashTotalFlashcards: "மொத்த ஃபிளாஷ்கார்டுகள்",
    dashMasteredCards: "தேர்ச்சி பெற்ற அட்டைகள்",
    dashDailyStreak: "படிப்புத் தொடர்ச்சி",
    dashRetentionScore: "நினைவாற்றல் மதிப்பீடு",
    dashDueCount: "மீளாய்வு செய்ய வேண்டியவை",
    dashStartLearning: "கற்றலைத் தொடங்குங்கள்",
    dashViewMyDecks: "எனது தொகுப்புகளைப் பார்க்கவும்",
    dashLessonsInProgress: "பாடங்கள் செயல்பாட்டில் உள்ளன",
    dashLessonsComplete: "பாடங்கள் நிறைவடைந்தன",
    dashLessonsUpcoming: "வரவிருக்கும் பாடங்கள்",
    dashStudyProgress: "உங்கள் படிப்பு முன்னேற்றம்",
    dashContinueWhere: "நீங்கள் விட்ட இடத்திலிருந்து தொடருங்கள்",
    dashViewAllDecks: "அனைத்து தொகுப்புகளையும் பார்க்கவும் →",
    dashTracksManaged: "நிர்வகிக்கப்படும் பாதைகள்",
    dashAvgAccuracy: "சராசரி துல்லியம்",

    // Decks
    decksTitle: "எனது படிப்புக் தொகுப்புகள்",
    decksSubtitle: "உங்கள் மொழிக் கற்றல் படிப்புக் தொகுப்புகளை உருவாக்கி, நிர்வகித்து, பயிற்சி செய்யுங்கள்.",
    decksCreateBtn: "+ புதிய படிப்புக் தொகுப்பு உருவாக்கவும்",
    decksStudyNow: "இப்போது படிக்கவும்",
    decksManageCards: "அட்டைகளை நிர்வகிக்கவும்",
    decksEdit: "திருத்து",
    decksDelete: "நீக்கு",
    decksClone: "நகலெடு",
    decksEmptyTitle: "படிப்புக் தொகுப்புகள் எதுவும் இல்லை",
    decksEmptyLead: "படிப்புக் தொகுப்புகள் எதுவும் இல்லை",
    decksEmptyDesc: "கற்கத் தொடங்க ஒரு தொகுப்பை உருவாக்கவும்.",
    decksCreateFirst: "உங்கள் முதல் படிப்புக் தொகுப்பை உருவாக்கவும்",
    decksLoading: "படிப்புக் தொகுப்புகள் ஏற்றப்படுகின்றன...",
    decksErrorTitle: "தொகுப்புகளை ஏற்றுவதில் தோல்வி",
    decksRetry: "மீண்டும் முயற்சி செய்",
    decksPublicBadge: "பொதுவானது",
    decksPrivateBadge: "தனிப்பட்டது",
    decksCardCount: (n) => `${n} ${n === 1 ? "அட்டை" : "அட்டைகள்"}`,
    decksLanguageTrackLabel: "மொழிக் கற்றல் பாதை",
    decksLevelLabel: "நிலை",

    // Language Tracks
    tracksTitle: "மொழிக் கற்றல் பாதைகள்",
    tracksSubtitle: "மொழியியல் நிபுணர்களால் உருவாக்கப்பட்ட தேர்ந்தெடுக்கப்பட்ட கற்றல் பாதைகள்.",
    tracksBackToDecks: "படிப்புக் தொகுப்புகளுக்குத் திரும்பு",
    tracksCreateBtn: "+ மொழிக் கற்றல் பாதையை உருவாக்கவும்",
    tracksCreateFormTitle: "புதிய மொழிக் கற்றல் பாதை",
    tracksViewTrack: "பாதையைப் பார்க்கவும்",
    tracksBeginner: "தொடக்கநிலை",
    tracksIntermediate: "இடைநிலை",
    tracksAdvanced: "மேம்பட்ட நிலை",
    tracksDifficultyLevel: "சிரம நிலை",
    tracksIsoCode: "ஐஎஸ்ஓ குறியீடு",
    tracksIsoLabel: "ஐஎஸ்ஓ குறியீடு",
    tracksTrackName: "பாதையின் பெயர்",
    tracksIsoLanguageCode: "ஐஎஸ்ஓ மொழிக் குறியீடு",
    tracksDescription: "விளக்கம்",
    tracksCreateTrack: "பாதையை உருவாக்கவும்",
    tracksCreating: "உருவாக்கப்படுகிறது...",
    tracksCancel: "ரத்து செய்",
    tracksEmptyTitle: "மொழிக் கற்றல் பாதைகள் எதுவும் இல்லை",
    tracksEmptyDesc: "மொழியியல் நிபுணர்களால் உருவாக்கப்பட்ட கற்றல் பாதைகள் இங்கு தோன்றும்.",
    tracksAssignLinguist: "மொழியியல் நிபுணரை நியமிக்கவும்",
    tracksAssign: "நியமிக்கவும்",
    tracksLinguist: "மொழியியல் நிபுணர்:",
    tracksDecksCount: (n) => `${n} படிப்புத் தொகுப்புகள்`,

    // Create Deck
    createDeckTitle: "புதிய படிப்புத் தொகுப்பு உருவாக்கவும்",
    editDeckTitle: "படிப்புத் தொகுப்பைத் திருத்தவும்",
    createDeckSubtitle: "உங்கள் மொழிக் கற்றல் பயணத்திற்கான தனிப்பயனாக்கப்பட்ட ஃபிளாஷ்கார்டு தொகுப்பை உருவாக்கவும்.",
    createDeckSec1Title: "தொகுப்பு தகவல்",
    createDeckSec1Desc: "உங்கள் படிப்புத் தொகுப்பு பற்றிய அடிப்படை விவரங்கள்.",
    createDeckTitleLabel: "தொகுப்பின் தலைப்பு",
    createDeckTitlePlaceholder: "எ.கா., Basic English Vocabulary",
    createDeckDescLabel: "விளக்கம்",
    createDeckDescPlaceholder: "இந்தத் தொகுப்பு எதைப் பற்றியது, கற்றல் இலக்குகள்...",
    createDeckSec2Title: "மொழி மற்றும் மொழிக் கற்றல் பாதை",
    createDeckSec2Desc: "நீங்கள் பயிற்சி செய்ய விரும்பும் மொழி மற்றும் கற்றல் பாதையைத் தேர்ந்தெடுக்கவும்.",
    createDeckLangLabel: "மொழி",
    createDeckLangSelectPrompt: "மொழியைத் தேர்ந்தெடுக்கவும்",
    createDeckTrackLabel: "மொழிக் கற்றல் பாதை",
    createDeckTrackSelectPrompt: "மொழிக் கற்றல் பாதையைத் தேர்ந்தெடுக்கவும்",
    createDeckChooseLangHint: "மொழியைத் தேர்ந்தெடுக்கவும்",
    createDeckChooseTrackHint: "கற்றல் பாதையைத் தேர்ந்தெடுக்கவும்",
    createDeckSelectedTrack: "தேர்ந்தெடுக்கப்பட்ட பாதை",
    createDeckSec3Title: "தெரிவுநிலை",
    createDeckSec3Desc: "மற்ற கற்பவர்கள் இந்தத் தொகுப்பைக் கண்டறியலாமா என்பதைத் தேர்வுசெய்க.",
    createDeckMakePublic: "இந்தத் தொகுப்பைப் பொதுவில் காண்பிக்கவும்",
    createDeckPublicHint: "மற்ற கற்றவர்களுக்கு இந்தத் தொகுப்பைக் கண்டறிந்து பயிற்சி செய்ய அனுமதிக்கவும்.",
    createDeckSec4Title: "ஃபிளாஷ்கார்டுகள்",
    createDeckSec4Desc: "சொற்களஞ்சிய அட்டைகளை சேர்க்கவும்.",
    createDeckAddCardHeader: "ஃபிளாஷ்கார்டைச் சேர்க்கவும்",
    createDeckFrontLabel: "முன்பக்கம்",
    createDeckFrontPlaceholder: "எ.கா., Word / Concept",
    createDeckBackLabel: "பின்பக்கம்",
    createDeckBackPlaceholder: "எ.கா., Translation / Meaning",
    createDeckAddCardBtn: "+ ஃபிளாஷ்கார்டைச் சேர்க்கவும்",
    createDeckCardsListTitle: "இந்தத் தொகுப்பில் உள்ள அட்டைகள்",
    createDeckRemoveCard: "நீக்கு",
    createDeckCancelBtn: "ரத்து செய்",
    createDeckSubmitBtn: "தொகுப்பை உருவாக்கவும்",
    createDeckUpdateBtn: "தொகுப்பைப் புதுப்பிக்கவும்",
    createDeckSubmitting: "உருவாக்கப்படுகிறது...",
    createDeckUpdating: "சேமிக்கப்படுகிறது...",

    // Study
    studySessionTitle: "படிப்பு அமர்வு",
    studyBackToDecks: "படிப்புக் தொகுப்புகளுக்குத் திரும்பு",
    studyFlipCard: "அட்டையைத் திருப்பு",
    studyShowAnswer: "விடையைக் காட்டு",
    studyNext: "அடுத்தது",
    studyPrevious: "முந்தையது",

    // Deck Details
    detailsManageCards: "அட்டைகளை நிர்வகிக்கவும்",
    detailsAddCardHeader: "தொகுப்பில் ஃபிளாஷ்கார்டைச் சேர்க்கவும்",
    detailsAddCardBtn: "+ தொகுப்பில் சேர்க்கவும்",
  },
};

export function useLanguage() {
  const reduxUser = useSelector((state) => state.auth?.user);

  const detectLanguage = () => {
    if (reduxUser?.nativeLanguage) {
      return reduxUser.nativeLanguage;
    }
    const explicit = localStorage.getItem("langloop_native_language");
    if (explicit) return explicit;

    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u?.nativeLanguage) return u.nativeLanguage;
      }
    } catch (e) {}

    return "English";
  };

  const [currentLang, setCurrentLang] = useState(detectLanguage);

  useEffect(() => {
    setCurrentLang(detectLanguage());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduxUser]);

  useEffect(() => {
    const handleLangChange = () => {
      setCurrentLang(detectLanguage());
    };
    window.addEventListener("langloop_language_change", handleLangChange);
    window.addEventListener("storage", handleLangChange);
    return () => {
      window.removeEventListener("langloop_language_change", handleLangChange);
      window.removeEventListener("storage", handleLangChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduxUser]);

  const isTamil = isTamilLanguage(currentLang);
  const langKey = isTamil ? "ta" : "en";
  const t = translations[langKey] || translations.en;

  const setNativeLanguage = (newLang) => {
    setStoredNativeLanguage(newLang);
    setCurrentLang(newLang);
  };

  return {
    language: currentLang,
    isTamil,
    t,
    setNativeLanguage,
  };
}
