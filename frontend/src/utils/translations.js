import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";

/**
 * Supported UI Languages (Exactly 2: Tamil and English)
 * 1. Tamil — தமிழ் / Tamil (ta)
 * 2. English — English (en)
 */
export const SUPPORTED_LANGUAGES = [
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", label: "தமிழ்", flag: "🇮🇳" },
  { code: "en", name: "English", nativeName: "English", label: "English", flag: "🇬🇧" },
];

export const supportedUiLanguages = SUPPORTED_LANGUAGES;

/**
 * Normalizes any language string to a supported UI code (ta or en).
 * Non-supported languages (including Malayalam and Hindi) safely fall back to "en".
 */
export const normalizeLangCode = (raw) => {
  if (!raw) return "en";
  const s = String(raw).trim().toLowerCase();
  if (
    s === "ta" ||
    s === "tam" ||
    s === "tamil" ||
    s === "தமிழ்" ||
    s.includes("தமிழ்") ||
    s.includes("tamil")
  ) {
    return "ta";
  }
  if (s === "en" || s === "eng" || s === "english") return "en";
  return "en";
};

export const getLanguageObject = (codeOrName) => {
  const code = normalizeLangCode(codeOrName);
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ||
    SUPPORTED_LANGUAGES.find((l) => l.code === "en") ||
    SUPPORTED_LANGUAGES[0]
  );
};

export const isTamilLanguage = (lang) => normalizeLangCode(lang) === "ta";
export const isEnglishLanguage = (lang) => normalizeLangCode(lang) === "en";
export const isMalayalamLanguage = () => false;
export const isHindiLanguage = () => false;

/**
 * Reads stored UI language.
 * Follows priority:
 * 1. localStorage 'langloop_ui_language'
 * 2. localStorage 'langloop_native_language'
 * 3. localStorage user object nativeLanguage
 * 4. Fallback to English
 */
export const getStoredUiLanguage = () => {
  try {
    const explicitUi = localStorage.getItem("langloop_ui_language");
    if (explicitUi) return normalizeLangCode(explicitUi);

    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      if (parsed?.uiLanguage) return normalizeLangCode(parsed.uiLanguage);
      if (parsed?.nativeLanguage) return normalizeLangCode(parsed.nativeLanguage);
    }

    const explicitNative = localStorage.getItem("langloop_native_language");
    if (explicitNative) return normalizeLangCode(explicitNative);
  } catch (e) {}
  return "en";
};

export const setStoredUiLanguage = (langCodeOrName) => {
  const code = normalizeLangCode(langCodeOrName);
  const langObj = getLanguageObject(code);
  try {
    localStorage.setItem("langloop_ui_language", code);

    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      parsed.uiLanguage = code;
      // Do NOT overwrite nativeLanguage - Native Language and UI Language must remain separate
      localStorage.setItem("user", JSON.stringify(parsed));
    }
  } catch (e) {}

  window.dispatchEvent(
    new CustomEvent("langloop_ui_lang_change", {
      detail: { code, name: langObj.name, lang: langObj },
    })
  );
  window.dispatchEvent(
    new CustomEvent("langloop_language_change", { detail: langObj.name })
  );
};

// Backward-compatibility aliases
export const getStoredNativeLanguage = () => {
  try {
    const explicitNative = localStorage.getItem("langloop_native_language");
    if (explicitNative) return explicitNative;
    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      if (parsed?.nativeLanguage) return parsed.nativeLanguage;
    }
  } catch (e) {}
  const code = getStoredUiLanguage();
  return getLanguageObject(code).name;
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
  if (!localStorage.getItem("langloop_ui_language")) {
    setStoredUiLanguage(lang);
  }
};

export const getStoredLearningLanguage = () => {
  try {
    const explicit =
      localStorage.getItem("langloop_current_learning_language") ||
      localStorage.getItem("langloop_learning_language");
    if (explicit) return explicit;

    const userRaw = localStorage.getItem("user");
    if (userRaw) {
      const parsed = JSON.parse(userRaw);
      if (parsed?.learningLanguage) return parsed.learningLanguage;
    }
  } catch (e) {}
  return "Spanish";
};

/**
 * Formats difficulty badge level into localized text.
 */
export const formatDifficulty = (rawLevel, langOrIsTamil) => {
  if (!rawLevel) return "";
  const level = String(rawLevel).toLowerCase();
  let code = "en";
  if (typeof langOrIsTamil === "boolean") {
    code = langOrIsTamil ? "ta" : "en";
  } else if (typeof langOrIsTamil === "string") {
    code = normalizeLangCode(langOrIsTamil);
  } else {
    code = getStoredUiLanguage();
  }

  const difficultyMap = {
    ta: {
      beginner: "தொடக்கநிலை",
      intermediate: "இடைநிலை",
      advanced: "மேம்பட்ட நிலை",
    },
    ml: {
      beginner: "തുടക്കക്കാരൻ",
      intermediate: "ഇന്റർമീഡിയറ്റ്",
      advanced: "അഡ്വാൻസ്ഡ്",
    },
    hi: {
      beginner: "शुरुआती",
      intermediate: "मध्यम",
      advanced: "उन्नत",
    },
    en: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
    },
  };

  const map = difficultyMap[code] || difficultyMap.en;
  if (level.includes("begin") || level.includes("basic") || level.includes("element")) {
    return map.beginner;
  }
  if (level.includes("intermed")) {
    return map.intermediate;
  }
  if (level.includes("advance")) {
    return map.advanced;
  }
  return level.charAt(0).toUpperCase() + level.slice(1);
};

export const translations = {
  en: {
    // Navbar & Header
    navDashboard: "Dashboard",
    navDecks: "My Decks",
    navStudy: "Study",
    navStudyActive: "Active",
    navProgress: "Progress",
    navAnalytics: "Analytics",
    navLanguages: "Languages",
    navSettings: "Settings",
    navLogout: "Logout",
    navGreeting: (name) => `Hi, ${name}`,
    navLogin: "Log In",
    navRegister: "Register",
    navSearchPlaceholder: "Search decks, languages, or anything...",
    navKeepGoing: "Keep going,",
    navProfile: "Profile",
    navThemeDark: "Dark Theme",
    navThemeLight: "Light Theme",
    navLearnerSpace: "LEARNER SPACE",
    navLearningBadge: "Learning:",
    navUiLang: "UI Language",
    navQuote: "“A new language is a new world.”",

    // Dashboard
    dashWelcome: (name) => `Hello, ${name}!`,
    dashSubtitle: "Welcome back to your language journey.",
    dashGreetingMorning: (name) => `Good morning, ${name} ✨`,
    dashGreetingAfternoon: (name) => `Good afternoon, ${name} ✨`,
    dashGreetingEvening: (name) => `Good evening, ${name} ✨`,
    dashTotalDecks: "Total Decks",
    dashTotalFlashcards: "Total Flashcards",
    dashMasteredCards: "Mastered Cards",
    dashDailyStreak: "Daily Streak",
    dashRetentionScore: "Retention Score",
    dashDueCount: "Due for Review",
    dashStartLearning: "Start Learning",
    dashViewMyDecks: "View My Decks",
    dashCreateDeck: "+ Create Deck",
    dashLessonsInProgress: "Lessons in progress",
    dashLessonsComplete: "Lessons complete",
    dashLessonsUpcoming: "Lessons upcoming",
    dashStudyProgress: "Your Study Progress",
    dashContinueWhere: "Continue where you left off",
    dashRecentDecks: "Recent Decks",
    dashViewAllDecks: "View All Decks →",
    dashTracksManaged: "Tracks Managed",
    dashAvgAccuracy: "Avg Accuracy",
    dashCardsStudied: "Cards Studied",
    dashAccuracy: "Accuracy",
    dashMastered: "Mastered",
    dashDueForReview: "Due for Review",
    dashStreakDays: (n) => `${n} Day${n === 1 ? "" : "s"}`,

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
    decksSearchPlaceholder: "Search decks...",
    decksFilterAll: "All Levels",
    decksFilterBeginner: "Beginner",
    decksFilterIntermediate: "Intermediate",
    decksFilterAdvanced: "Advanced",

    // Create / Edit Deck
    createDeckTitle: "Create New Deck",
    createDeckSubtitle: "Create a language learning deck and organize content for your learners.",
    editDeckTitle: "Edit Deck",
    editDeckSubtitle: "Update your deck details and manage its flashcards.",
    createDeckSec1Title: "Deck Information",
    createDeckTitleLabel: "Deck Title",
    createDeckTitlePlaceholder: "e.g. Essential Travel Phrases",
    createDeckDescLabel: "Description",
    createDeckDescPlaceholder: "Brief description of what learners will study in this deck...",
    createDeckSec2Title: "Language & Level",
    createDeckSec2Desc: "Select the target language and proficiency level for this deck.",
    createDeckLangLabel: "Language",
    createDeckLangSelectPrompt: "Select language",
    createDeckChooseLangHint: "The target language this deck teaches.",
    createDeckTrackLabel: "Level / Track",
    createDeckTrackSelectPrompt: "Select proficiency level",
    createDeckChooseTrackHint: "Target proficiency level for learners.",
    createDeckSec3Title: "Deck Settings",
    createDeckSec3Desc: "Configure visibility and capacity for this deck.",
    createDeckVisibilityLabel: "Visibility",
    createDeckMakePublic: "Public",
    createDeckPublicHint: "Public decks can be discovered and studied by all enrolled learners.",
    createDeckCapacityLabel: "Capacity",
    createDeckCapacityHint: "Maximum number of flashcards this deck can hold.",
    createDeckSec4Title: "Flashcards (Optional)",
    createDeckSec4Desc: "Add starter flashcards to this deck now, or add them later.",
    createDeckAddCardHeader: "Add Flashcard",
    createDeckFrontLabel: "Front (Question)",
    createDeckFrontPlaceholder: "e.g. How are you doing?",
    createDeckBackLabel: "Back (Answer)",
    createDeckBackPlaceholder: "e.g. A friendly way to ask how someone is.",
    createDeckAddCardBtn: "+ Add Flashcard",
    createDeckCardsListTitle: "Deck Flashcards",
    createDeckRemoveCard: "Remove",
    createDeckCancelBtn: "Cancel",
    createDeckUpdating: "Updating...",
    createDeckSubmitting: "Creating...",
    createDeckUpdateBtn: "Update Deck",
    createDeckSubmitBtn: "Create Deck",

    // Study Session / Flashcard Player
    studySessionTitle: "Study Session",
    studyBackToDecks: "Back to Decks",
    studyExitReview: "Exit Review",
    studyFlipCard: "Flip Card",
    studyShowAnswer: "Show Answer",
    studyNext: "Next",
    studyPrevious: "Previous",
    studyCardProgress: (current, total) => `Card ${current} of ${total}`,
    studyWhatDoesThisMean: "What does this mean?",
    studyHowWellDidYouKnow: "How well did you know this?",
    studyAnswer: "Answer",
    studyPronunciation: "Pronunciation:",
    studyExample: "Example:",
    studyRatePrompt: "How well did you know this?",
    studyAgain: "Again",
    studyAgainDesc: "I didn't remember.",
    studyHard: "Hard",
    studyHardDesc: "I remembered, but it was difficult.",
    studyGood: "Good",
    studyGoodDesc: "I remembered normally.",
    studyEasy: "Easy",
    studyEasyDesc: "I remembered very easily.",
    studyWellDone: "Well Done!",
    studyGreatWork: "Great Work!",
    studySessionComplete: "Session Complete",
    studyCardsReviewed: "Cards Reviewed",
    studyAccuracy: "Accuracy",
    studyStudyAgain: "Study Again",
    studyFinish: "Finish",
    studyBackToDashboard: "Back to Dashboard",
    studyPromptLabel: "Question",
    studyAnswerLabel: "Answer",
    studyMastered: "Mastered",
    studyLearning: "Learning",
    studyNew: "New",

    // Progress & Analytics
    progressTitle: "Progress",
    progressSubtitle: "Track what you learned, how much you completed, and your current learning activity.",
    progressOverallTitle: (pct) => `Overall Learning Progress — ${pct}%`,
    progressOverallDesc: "Your overall completion across the selected learning content.",
    progressLearned: "Learned:",
    progressMastered: "Mastered:",
    progressNeedPractice: "Need Practice:",
    progressDeckProgress: "Deck Progress",
    progressRecentActivity: "Recent Activity",
    progressDayStreak: "Day Streak",
    analyticsTitle: "Analytics",
    analyticsSubtitle: "Your learning activity and performance at a glance",
    analyticsCardsStudied: "Cards Studied",
    analyticsStudyTime: "Study Time",
    analyticsAccuracy: "Accuracy",
    analyticsStudyActivity: "Study Activity",
    analyticsLast7Days: "Last 7 Days (Mon - Sun)",
    analyticsRetention: "Retention Score",
    analyticsDaily: "Daily",
    analyticsWeekly: "Weekly",
    analyticsMonthly: "Monthly",
    analyticsStreak: "Streak",
    analyticsMilestones: "Achievements & Milestones",
    analyticsCompletion: "Completion",

    // Languages
    languagesTitle: "My Languages",
    languagesSubtitle: "Manage the languages you're learning and continue your learning journey.",
    languagesCurrentLearning: "Current Learning Language",
    languagesCurrentlyLearning: (lang) => `You're currently learning ${lang}`,
    languagesAddLanguage: "Add Language",
    languagesContinue: "Continue",
    languagesAllLanguages: "Other Learning Languages",
    languagesNativeNotice: "Native language (controls UI)",

    // Common
    commonCancel: "Cancel",
    commonSave: "Save",
    commonDelete: "Delete",
    commonEdit: "Edit",
    commonClose: "Close",
    commonBack: "Back",
    commonLoading: "Loading...",
    commonRetry: "Retry",
    commonViewAll: "View All",

    // Admin Dashboard
    adminConsole: "ADMIN CONSOLE",
    navUserManagement: "User Management",
    navLinguists: "Linguists",
    navReports: "Reports",
    buildingConnectedWorld: "Building a More Connected World",
    manageCommunitySubtext: "Manage, monitor, and grow the LangLoop community. Empower learners, support linguists, and make languages accessible worldwide.",
    addNewLanguage: "Add New Language",
    assignLinguist: "Assign Linguist",
    exploreDecks: "Explore Decks",
    pillCreate: "Create",
    pillLearn: "Learn",
    pillShare: "Share",
    pillConnect: "Connect",
    pillGrow: "Grow",
    totalUsers: "Total Users",
    learners: "Learners",
    linguists: "Linguists",
    admins: "Admins",
    languages: "Languages",
    decks: "Decks",
    flashcards: "Flashcards",
    quickActions: "Quick Actions",
    systemHealth: "System Health",
    allSystemsOperational: "All Systems Operational",
    apiServer: "API Server",
    database: "Database",
    userGrowth: "User Growth",
    platformActivity: "Platform Activity",
    popularLanguages: "Popular Languages",
    recentUsers: "Recent Users",
    myDecksContent: "My Decks & Content",
    topPerformingDecks: "Top Performing Decks",
    adminSearchPlaceholder: "Search users, languages, decks, or content...",
    manageUsers: "Manage Users",
    reviewContent: "Review Content",
    viewReports: "View Reports",

    // Linguist Dashboard
    linguistPortal: "LINGUIST PORTAL",
    contentCreator: "CONTENT CREATOR",
    createKnowledgeHeadline: "Create Knowledge.",
    changeLives: "Change Lives.",
    linguistHeroSubtext: "Your content helps learners around the world discover new cultures, broaden their horizons, and unlock brighter opportunities.",
    createNewDeck: "+ Create New Deck",
    manageLanguages: "Manage Languages",
    myLanguages: "My Languages",
    assignedLanguages: "Assigned languages",
    totalDecksCreated: "Total decks created",
    totalFlashcardsAdded: "Total flashcards added",
    learnersUsingContent: "Learners using your content",
    yourLanguagesTitle: "Your Languages",
    yourLanguagesSub: "Manage the languages you are assigned to create content for.",
    learnerEngagement: "Learner Engagement",
    activeStudySessions: "Active study sessions across your content",
    yourImpact: "Your Impact",
    makingDifference: "You're making a difference!",
    activeLearners: "Active Learners",
    avgLearnerAccuracy: "Avg. Learner Accuracy",
    studySessions: "Study Sessions",
    contentRating: "Content Rating",
    addFlashcard: "+ Add Flashcard",
    viewLearnerFeedback: "View Learner Feedback",
    decksInProgress: "Decks currently published or in progress",
    manageDeck: "Manage Deck →",
    linguistSearchPlaceholder: "Search languages, decks, flashcards, or learners...",

    // Learner Dashboard & Study
    keepGoing: "Keep going!",
    continueLearning: "Continue Learning",
    startReview: "Start Review",
    cardsDue: "Cards Due",
    newCards: "New Cards",
    reviewCards: "Review Cards",
    estimatedTime: "Estimated Time",
    todaysStudy: "Today's Study",
    cardsReadyForReview: "cards ready for review",

    // Structured Dashboard
    dashboard: {
      welcome: "Welcome back",
      totalUsers: "Total Users",
      learners: "Learners",
      linguists: "Linguists",
      admins: "Admins",
      languages: "Languages",
      decks: "Decks",
      flashcards: "Flashcards",
    },
  },

  ta: {
    // Navbar & Header
    navDashboard: "டேஷ்போர்டு",
    navDecks: "எனது தொகுப்புகள்",
    navStudy: "படிப்பு",
    navStudyActive: "செயலில்",
    navProgress: "முன்னேற்றம்",
    navAnalytics: "பகுப்பாய்வு",
    navLanguages: "மொழிகள்",
    navSettings: "அமைப்புகள்",
    navLogout: "வெளியேறு",
    navGreeting: (name) => `வணக்கம், ${name}!`,
    navLogin: "உள்நுழைய",
    navRegister: "பதிவு செய்ய",
    navSearchPlaceholder: "தொகுப்புகள், மொழிகளைத் தேட...",
    navKeepGoing: "தொடர்ந்து முன்னேறுங்கள்,",
    navProfile: "சுயவிவரம்",
    navThemeDark: "இருண்ட பயன்முறை",
    navThemeLight: "வெளிச்ச பயன்முறை",
    navLearnerSpace: "கற்பவர் பகுதி",
    navLearningBadge: "கற்கிறீர்கள்:",
    navUiLang: "மொழி இடைமுகம்",
    navQuote: "“ஒரு புதிய மொழி ஒரு புதிய உலகம்.”",

    // Dashboard
    dashWelcome: (name) => `வணக்கம், ${name}!`,
    dashSubtitle: "உங்கள் மொழிக் கற்றல் பயணத்திற்கு மீண்டும் வரவேற்கிறோம்.",
    dashGreetingMorning: (name) => `இனிய காலை வணக்கம், ${name} ✨`,
    dashGreetingAfternoon: (name) => `இனிய மதிய வணக்கம், ${name} ✨`,
    dashGreetingEvening: (name) => `இனிய மாலை வணக்கம், ${name} ✨`,
    dashTotalDecks: "மொத்த தொகுப்புகள்",
    dashTotalFlashcards: "மொத்த ஃபிளாஷ்கார்டுகள்",
    dashMasteredCards: "தேர்ச்சி பெற்ற அட்டைகள்",
    dashDailyStreak: "படிப்புத் தொடர்ச்சி",
    dashRetentionScore: "நினைவாற்றல் மதிப்பீடு",
    dashDueCount: "மீளாய்வு செய்ய வேண்டியவை",
    dashStartLearning: "கற்றலைத் தொடங்குங்கள்",
    dashViewMyDecks: "எனது தொகுப்புகளைப் பார்க்கவும்",
    dashCreateDeck: "+ புதிய தொகுப்பு",
    dashLessonsInProgress: "பாடங்கள் செயல்பாட்டில் உள்ளன",
    dashLessonsComplete: "பாடங்கள் நிறைவடைந்தன",
    dashLessonsUpcoming: "வரவிருக்கும் பாடங்கள்",
    dashStudyProgress: "உங்கள் படிப்பு முன்னேற்றம்",
    dashContinueWhere: "நீங்கள் விட்ட இடத்திலிருந்து தொடருங்கள்",
    dashRecentDecks: "சமீபத்திய தொகுப்புகள்",
    dashViewAllDecks: "அனைத்து தொகுப்புகளையும் பார்க்கவும் →",
    dashTracksManaged: "நிர்வகிக்கப்படும் பாதைகள்",
    dashAvgAccuracy: "சராசரி துல்லியம்",
    dashCardsStudied: "படித்த அட்டைகள்",
    dashAccuracy: "துல்லியம்",
    dashMastered: "தேர்ச்சி பெற்றது",
    dashDueForReview: "மீளாய்வு செய்ய வேண்டியவை",
    dashStreakDays: (n) => `${n} நாட்கள்`,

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
    decksSearchPlaceholder: "தொகுப்புகளைத் தேடுங்கள்...",
    decksFilterAll: "அனைத்து நிலைகளும்",
    decksFilterBeginner: "தொடக்கநிலை",
    decksFilterIntermediate: "இடைநிலை",
    decksFilterAdvanced: "மேம்பட்ட நிலை",

    // Create / Edit Deck
    createDeckTitle: "புதிய தொகுப்பை உருவாக்கு",
    createDeckSubtitle: "ஒரு மொழிக் கற்றல் தொகுப்பை உருவாக்கி, கற்பவர்களுக்கான உள்ளடக்கத்தை ஒழுங்கமைக்கவும்.",
    editDeckTitle: "தொகுப்பைத் திருத்து",
    editDeckSubtitle: "உங்கள் தொகுப்பு விவரங்களைப் புதுப்பித்து, அதன் ஃபிளாஷ்கார்டுகளை நிர்வகிக்கவும்.",
    createDeckSec1Title: "தொகுப்பு தகவல்",
    createDeckTitleLabel: "தொகுப்பு தலைப்பு",
    createDeckTitlePlaceholder: "எ.கா. அன்றாட உரையாடல்கள்",
    createDeckDescLabel: "விளக்கம்",
    createDeckDescPlaceholder: "கற்பவர்கள் இதில் என்ன கற்பார்கள் என்பதன் சுருக்கம்...",
    createDeckSec2Title: "மொழி & நிலை",
    createDeckSec2Desc: "இந்தத் தொகுப்பிற்கான இலக்கு மொழி மற்றும் நிலையைத் தேர்ந்தெடுக்கவும்.",
    createDeckLangLabel: "மொழி",
    createDeckLangSelectPrompt: "மொழியைத் தேர்ந்தெடுக்கவும்",
    createDeckChooseLangHint: "இந்தத் தொகுப்பு கற்பிக்கும் மொழி.",
    createDeckTrackLabel: "நிலை / பாதை",
    createDeckTrackSelectPrompt: "நிலையைத் தேர்ந்தெடுக்கவும்",
    createDeckChooseTrackHint: "கற்பவர்களுக்கான தகுதி நிலை.",
    createDeckSec3Title: "தொகுப்பு அமைப்புகள்",
    createDeckSec3Desc: "இந்தத் தொகுப்பிற்கான தெரிவுநிலை மற்றும் திறனை உள்ளமைக்கவும்.",
    createDeckVisibilityLabel: "தெரிவுநிலை",
    createDeckMakePublic: "பொதுவானது",
    createDeckPublicHint: "பொதுத் தொகுப்புகளை அனைத்துக் கற்பவர்களும் பார்க்க முடியும்.",
    createDeckCapacityLabel: "கொள்ளளவு",
    createDeckCapacityHint: "இந்தத் தொகுப்பில் இருக்கக்கூடிய அதிகபட்ச அட்டைகளின் எண்ணிக்கை.",
    createDeckSec4Title: "ஃபிளாஷ்கார்டுகள் (விருப்பத்திற்குரியது)",
    createDeckSec4Desc: "இப்போதே அட்டைகளைச் சேர்க்கவும், அல்லது பின்னர் சேர்க்கலாம்.",
    createDeckAddCardHeader: "அட்டை சேர்",
    createDeckFrontLabel: "கேள்வி / முன்பக்கம்",
    createDeckFrontPlaceholder: "எ.கா. How are you doing?",
    createDeckBackLabel: "பதில் / பின்பக்கம்",
    createDeckBackPlaceholder: "எ.கா. எப்படி இருக்கிறீர்கள்?",
    createDeckAddCardBtn: "+ அட்டை சேர்",
    createDeckCardsListTitle: "தொகுப்பு அட்டைகள்",
    createDeckRemoveCard: "நீக்கு",
    createDeckCancelBtn: "ரத்துசெய்",
    createDeckUpdating: "புதுப்பிக்கிறது...",
    createDeckSubmitting: "உருவாக்குகிறது...",
    createDeckUpdateBtn: "தொகுப்பைப் புதுப்பி",
    createDeckSubmitBtn: "தொகுப்பை உருவாக்கு",

    // Study Session / Flashcard Player
    studySessionTitle: "படிப்பு அமர்வு",
    studyBackToDecks: "படிப்புக் தொகுப்புகளுக்குத் திரும்பு",
    studyExitReview: "மீளாய்விலிருந்து வெளியேறு",
    studyFlipCard: "அட்டையைத் திருப்பு",
    studyShowAnswer: "விடையைக் காட்டு",
    studyNext: "அடுத்தது",
    studyPrevious: "முந்தையது",
    studyCardProgress: (current, total) => `அட்டை ${current} / ${total}`,
    studyWhatDoesThisMean: "இதன் பொருள் என்ன?",
    studyHowWellDidYouKnow: "இதை நீங்கள் எவ்வளவு நன்றாக நினைவில் வைத்திருக்கிறீர்கள்?",
    studyAnswer: "பதில்",
    studyPronunciation: "உச்சரிப்பு:",
    studyExample: "உதாரணம்:",
    studyRatePrompt: "இதை நீங்கள் எவ்வளவு நன்றாக நினைவில் வைத்திருக்கிறீர்கள்?",
    studyAgain: "மீண்டும்",
    studyAgainDesc: "எனக்கு நினைவில் இல்லை.",
    studyHard: "கடினம்",
    studyHardDesc: "நினைவில் இருந்தது, ஆனால் கடினமாக இருந்தது.",
    studyGood: "நன்று",
    studyGoodDesc: "சரியாக நினைவில் இருந்தது.",
    studyEasy: "எளிது",
    studyEasyDesc: "மிக எளிதாக நினைவில் இருந்தது.",
    studyWellDone: "அருமை!",
    studyGreatWork: "சிறந்த வேலை!",
    studySessionComplete: "அமர்வு முடிந்தது",
    studyCardsReviewed: "மதிப்பாய்வு செய்யப்பட்ட அட்டைகள்",
    studyAccuracy: "துல்லியம்",
    studyStudyAgain: "மீண்டும் படிக்கவும்",
    studyFinish: "முடிக்கவும்",
    studyBackToDashboard: "டேஷ்போர்டுக்குத் திரும்பு",
    studyPromptLabel: "வினா",
    studyAnswerLabel: "விடை",
    studyMastered: "தேர்ச்சி பெற்றது",
    studyLearning: "கற்றல்",
    studyNew: "புதியது",

    // Progress & Analytics
    progressTitle: "முன்னேற்றம்",
    progressSubtitle: "நீங்கள் என்ன கற்றுக்கொண்டீர்கள், எவ்வளவு முடித்துள்ளீர்கள், மற்றும் உங்கள் தற்போதைய கற்றல் செயல்பாடு ஆகியவற்றைக் கண்காணிக்கவும்.",
    progressOverallTitle: (pct) => `ஒட்டுமொத்த கற்றல் முன்னேற்றம் — ${pct}%`,
    progressOverallDesc: "தேர்ந்தெடுக்கப்பட்ட கற்றல் உள்ளடக்கத்தில் உங்கள் ஒட்டுமொத்த நிறைவு.",
    progressLearned: "கற்றவை:",
    progressMastered: "தேர்ச்சி பெற்றவை:",
    progressNeedPractice: "பயிற்சி தேவை:",
    progressDeckProgress: "தொகுப்பு முன்னேற்றம்",
    progressRecentActivity: "சமீபத்திய செயல்பாடு",
    progressDayStreak: "தொடர் நாட்கள்",
    analyticsTitle: "பகுப்பாய்வு",
    analyticsSubtitle: "உங்கள் கற்றல் செயல்பாடு மற்றும் செயல்திறன் ஒரே பார்வையில்",
    analyticsCardsStudied: "படித்த அட்டைகள்",
    analyticsStudyTime: "படிப்பு நேரம்",
    analyticsAccuracy: "துல்லியம்",
    analyticsStudyActivity: "படிப்புச் செயல்பாடு",
    analyticsLast7Days: "கடந்த 7 நாட்கள் (திங்கள் - ஞாயிறு)",
    analyticsRetention: "நினைவாற்றல் மதிப்பீடு",
    analyticsDaily: "தினசரி",
    analyticsWeekly: "வாராந்திர",
    analyticsMonthly: "மாதாந்திர",
    analyticsStreak: "படிப்புத் தொடர்ச்சி",
    analyticsMilestones: "சாதனைகள் மற்றும் மைல்கற்கள்",
    analyticsCompletion: "நிறைவு விகிதம்",

    // Languages
    languagesTitle: "எனது மொழிகள்",
    languagesSubtitle: "உங்கள் மொழிக் கற்றல் பயணத்தை நிர்வகியுங்கள்.",
    languagesCurrentLearning: "தற்போதைய கற்றல் மொழி",
    languagesCurrentlyLearning: (lang) => `நீங்கள் தற்போது ${lang} கற்கிறீர்கள்`,
    languagesAddLanguage: "மொழியைச் சேர்க்கவும்",
    languagesContinue: "தொடரவும்",
    languagesAllLanguages: "பிற கற்றல் மொழிகள்",
    languagesNativeNotice: "தாய்மொழி (UI இடைமுகத்திற்கு)",

    // Common
    commonCancel: "ரத்து செய்",
    commonSave: "சேமி",
    commonDelete: "நீக்கு",
    commonEdit: "திருத்து",
    commonClose: "மூடு",
    commonBack: "பின்செல்",
    commonLoading: "ஏற்றுகிறது...",
    commonRetry: "மீண்டும் முயற்சி செய்",
    commonViewAll: "அனைத்தையும் காண்க",

    // Admin Dashboard
    adminConsole: "நிர்வாகக் கட்டுப்பாட்டு மையம்",
    navUserManagement: "பயனர் மேலாண்மை",
    navLinguists: "மொழி ஆசிரியர்கள்",
    navReports: "அறிக்கைகள்",
    buildingConnectedWorld: "மேலும் இணைந்த உலகை உருவாக்குதல்",
    manageCommunitySubtext: "LangLoop சமூகத்தை நிர்வகித்து, கண்காணித்து வளர்க்கவும். கற்பவர்களை மேம்படுத்தி, மொழி ஆசிரியர்களுக்கு ஆதரவளித்து, உலகளவில் மொழிகளை அணுகக்கூடியதாக ஆக்குங்கள்.",
    addNewLanguage: "புதிய மொழியைச் சேர்க்கவும்",
    assignLinguist: "மொழி ஆசிரியர் ஒதுக்கவும்",
    exploreDecks: "தொகுப்புகளைப் பார்க்கவும்",
    pillCreate: "உருவாக்கு",
    pillLearn: "கற்க",
    pillShare: "பகிர்",
    pillConnect: "இணை",
    pillGrow: "வளர்",
    totalUsers: "மொத்த பயனர்கள்",
    learners: "கற்றவர்கள்",
    linguists: "மொழி ஆசிரியர்கள்",
    admins: "நிர்வாகிகள்",
    languages: "மொழிகள்",
    decks: "தொகுப்புகள்",
    flashcards: "ஃப்ளாஷ்கார்டுகள்",
    quickActions: "விரைவு செயல்கள்",
    systemHealth: "கணினி நலம்",
    allSystemsOperational: "அனைத்து அமைப்புகளும் செயல்பாட்டில் உள்ளன",
    apiServer: "API சேவையகம்",
    database: "தரவுத்தளம்",
    userGrowth: "பயனர் வளர்ச்சி",
    platformActivity: "தள செயல்பாடு",
    popularLanguages: "பிரபலமான மொழிகள்",
    recentUsers: "சமீபத்திய பயனர்கள்",
    myDecksContent: "எனது தொகுப்புகள் மற்றும் உள்ளடக்கம்",
    topPerformingDecks: "சிறப்பாக செயல்படும் தொகுப்புகள்",
    adminSearchPlaceholder: "பயனர்கள், மொழிகள், தொகுப்புகள் அல்லது உள்ளடக்கத்தைத் தேட...",
    manageUsers: "பயனர் மேலாண்மை",
    reviewContent: "உள்ளடக்கத்தை மதிப்பாய்வு செய்யவும்",
    viewReports: "அறிக்கைகளைப் பார்க்கவும்",

    // Linguist Dashboard
    linguistPortal: "மொழி ஆசிரியர் தளம்",
    contentCreator: "உள்ளடக்க உருவாக்குநர்",
    createKnowledgeHeadline: "அறிவை உருவாக்குங்கள்.",
    changeLives: "வாழ்க்கையை மாற்றுங்கள்.",
    linguistHeroSubtext: "உங்கள் உள்ளடக்கம் உலகெங்கிலும் உள்ள கற்பவர்கள் புதிய கலாச்சாரங்களைக் கண்டறியவும், தங்கள் அறிவை விரிவுபடுத்தவும், பிரகாசமான வாய்ப்புகளைத் திறக்கவும் உதவுகிறது.",
    createNewDeck: "+ புதிய தொகுப்பை உருவாக்கவும்",
    manageLanguages: "மொழிகளை நிர்வகிக்கவும்",
    myLanguages: "எனது மொழிகள்",
    assignedLanguages: "ஒதுக்கப்பட்ட மொழிகள்",
    totalDecksCreated: "உருவாக்கப்பட்ட மொத்த தொகுப்புகள்",
    totalFlashcardsAdded: "சேர்க்கப்பட்ட மொத்த ஃப்ளாஷ்கார்டுகள்",
    learnersUsingContent: "உங்கள் உள்ளடக்கத்தைப் பயன்படுத்தும் கற்பவர்கள்",
    yourLanguagesTitle: "உங்கள் மொழிகள்",
    yourLanguagesSub: "உள்ளடக்கத்தை உருவாக்க உங்களுக்கு ஒதுக்கப்பட்ட மொழிகளை நிர்வகிக்கவும்.",
    learnerEngagement: "கற்பவர் ஈடுபாடு",
    activeStudySessions: "உங்கள் உள்ளடக்கத்தில் செயலில் உள்ள படிப்பு அமர்வுகள்",
    yourImpact: "உங்கள் தாக்கம்",
    makingDifference: "நீங்கள் ஒரு மாற்றத்தை ஏற்படுத்துகிறீர்கள்!",
    activeLearners: "செயலில் உள்ள கற்பவர்கள்",
    avgLearnerAccuracy: "சராசரி கற்பவர் துல்லியம்",
    studySessions: "படிப்பு அமர்வுகள்",
    contentRating: "உள்ளடக்க மதிப்பீடு",
    addFlashcard: "+ ஃப்ளாஷ்கார்டு சேர்க்கவும்",
    viewLearnerFeedback: "கற்பவர் கருத்தைப் பார்க்கவும்",
    decksInProgress: "தற்போது வெளியிடப்பட்ட அல்லது செயல்பாட்டில் உள்ள தொகுப்புகள்",
    manageDeck: "தொகுப்பை நிர்வகிக்கவும் →",
    linguistSearchPlaceholder: "மொழிகள், தொகுப்புகள், அட்டைகளைத் தேட...",

    // Learner Dashboard & Study
    keepGoing: "தொடர்ந்து கற்றுக்கொள்ளுங்கள்!",
    continueLearning: "கற்றலைத் தொடரவும்",
    startReview: "மறுபயிற்சியைத் தொடங்கவும்",
    cardsDue: "இன்று மதிப்பாய்வு செய்ய வேண்டிய அட்டைகள்",
    newCards: "புதிய அட்டைகள்",
    reviewCards: "மதிப்பாய்வு அட்டைகள்",
    estimatedTime: "மதிப்பிடப்பட்ட நேரம்",
    todaysStudy: "இன்றைய படிப்பு",
    cardsReadyForReview: "அட்டைகள் மதிப்பாய்வுக்கு தயாராக உள்ளன",

    // Structured Dashboard
    dashboard: {
      welcome: "மீண்டும் வரவேற்கிறோம்",
      totalUsers: "மொத்த பயனர்கள்",
      learners: "கற்றவர்கள்",
      linguists: "மொழி ஆசிரியர்கள்",
      admins: "நிர்வாகிகள்",
      languages: "மொழிகள்",
      decks: "தொகுப்புகள்",
      flashcards: "ஃப்ளாஷ்கார்டுகள்",
    },
  },

  ml: {
    // Navbar & Header
    navDashboard: "ഡാഷ്‌ബോർഡ്",
    navDecks: "എന്റെ ഡെക്കുകൾ",
    navStudy: "പഠിക്കുക",
    navStudyActive: "സജീവം",
    navProgress: "പുരോഗതി",
    navAnalytics: "അനലിറ്റിക്സ്",
    navLanguages: "ഭാഷകൾ",
    navSettings: "ക്രമീകരണങ്ങൾ",
    navLogout: "ലോഗ് ഔട്ട്",
    navGreeting: (name) => `നമസ്കാരം, ${name}!`,
    navLogin: "ലോഗിൻ",
    navRegister: "രജിസ്റ്റർ ചെയ്യുക",
    navSearchPlaceholder: "ഡെക്കുകൾ, ഭാഷകൾ തിരയുക...",
    navKeepGoing: "തുടരുക,",
    navProfile: "പ്രൊഫൈൽ",
    navThemeDark: "ഡാർക്ക് തീം",
    navThemeLight: "ലൈറ്റ് തീം",
    navLearnerSpace: "പഠിതാവിന്റെ ഇടം",
    navLearningBadge: "പഠിക്കുന്നത്:",
    navUiLang: "യുഐ ഭാഷ",
    navQuote: "“ഒരു പുതിയ ഭാഷ ഒരു പുതിയ ലോകമാണ്.”",

    // Dashboard
    dashWelcome: (name) => `നമസ്കാരം, ${name}!`,
    dashSubtitle: "നിങ്ങളുടെ ഭാഷാ പഠന യാത്രയിലേക്ക് വീണ്ടും സ്വാഗതം.",
    dashGreetingMorning: (name) => `ശുഭോദയം, ${name} ✨`,
    dashGreetingAfternoon: (name) => `ശുഭദിനം, ${name} ✨`,
    dashGreetingEvening: (name) => `ശുഭസായാഹ്നം, ${name} ✨`,
    dashTotalDecks: "ആകെ ഡെക്കുകൾ",
    dashTotalFlashcards: "ആകെ ഫ്ലാഷ് കാർഡുകൾ",
    dashMasteredCards: "മാസ്റ്റർ ചെയ്ത കാർഡുകൾ",
    dashDailyStreak: "പ്രതിദിന സ്ട്രീക്ക്",
    dashRetentionScore: "റീട്ടെൻഷൻ സ്കോർ",
    dashDueCount: "പുനരവലോകനത്തിന് ഉള്ളവ",
    dashStartLearning: "പഠനം ആരംഭിക്കുക",
    dashViewMyDecks: "എന്റെ ഡെക്കുകൾ കാണുക",
    dashCreateDeck: "+ പുതിയ ഡെക്ക്",
    dashLessonsInProgress: "പുരോഗതിയിലുള്ള പാഠങ്ങൾ",
    dashLessonsComplete: "പൂർത്തിയായ പാഠങ്ങൾ",
    dashLessonsUpcoming: "വരാനിരിക്കുന്ന പാഠങ്ങൾ",
    dashStudyProgress: "നിങ്ങളുടെ പഠന പുരോഗതി",
    dashContinueWhere: "നിർത്തിയിടത്തുനിന്ന് തുടരുക",
    dashRecentDecks: "സമീപകാല ഡെക്കുകൾ",
    dashViewAllDecks: "എല്ലാ ഡെക്കുകളും കാണുക →",
    dashTracksManaged: "മാനേജ് ചെയ്യുന്ന ട്രാക്കുകൾ",
    dashAvgAccuracy: "ശരാശരി കൃത്യത",
    dashCardsStudied: "പഠിച്ച കാർഡുകൾ",
    dashAccuracy: "കൃത്യത",
    dashMastered: "മാസ്റ്റർ ചെയ്തവ",
    dashDueForReview: "റിവ്യൂ ചെയ്യേണ്ടവ",
    dashStreakDays: (n) => `${n} ദിവസങ്ങൾ`,

    // Decks
    decksTitle: "എന്റെ പഠന ഡെക്കുകൾ",
    decksSubtitle: "നിങ്ങളുടെ ഭാഷാ പഠന ഡെക്കുകൾ നിർമ്മിക്കുക, കൈകാര്യം ചെയ്യുക, പഠിക്കുക.",
    decksCreateBtn: "+ പുതിയ ഡെക്ക് നിർമ്മിക്കുക",
    decksStudyNow: "ഇപ്പോൾ പഠിക്കുക",
    decksManageCards: "കാർഡുകൾ കൈകാര്യം ചെയ്യുക",
    decksEdit: "എഡിറ്റ്",
    decksDelete: "ഇല്ലാതാക്കുക",
    decksClone: "ക്ലോൺ ചെയ്യുക",
    decksEmptyTitle: "ഇതുവരെ പഠന ഡെക്കുകൾ ഒന്നുമില്ല",
    decksEmptyLead: "ഡെക്കുകൾ കണ്ടെത്താനായില്ല",
    decksEmptyDesc: "പഠിക്കാൻ ഒരു ഡെക്ക് ഉണ്ടാക്കുക.",
    decksCreateFirst: "നിങ്ങളുടെ ആദ്യ ഡെക്ക് ഉണ്ടാക്കുക",
    decksLoading: "ഡെക്കുകൾ ലോഡ് ചെയ്യുന്നു...",
    decksErrorTitle: "ഡെക്കുകൾ ലോഡുചെയ്യാനായില്ല",
    decksRetry: "വീണ്ടും ശ്രമിക്കുക",
    decksPublicBadge: "പബ്ലിക്",
    decksPrivateBadge: "പ്രൈവറ്റ്",
    decksCardCount: (n) => `${n} ${n === 1 ? "കാർഡ്" : "കാർഡുകൾ"}`,
    decksLanguageTrackLabel: "ഭാഷാ ട്രാക്ക്",
    decksLevelLabel: "ലെവൽ",
    decksSearchPlaceholder: "ഡെക്കുകൾ തിരയുക...",
    decksFilterAll: "എല്ലാ ലെവലുകളും",
    decksFilterBeginner: "തുടക്കക്കാരൻ",
    decksFilterIntermediate: "ഇന്റർമീഡിയറ്റ്",
    decksFilterAdvanced: "അഡ്വാൻസ്ഡ്",

    // Create / Edit Deck
    createDeckTitle: "പുതിയ ഡെക്ക് ഉണ്ടാക്കുക",
    createDeckSubtitle: "ഒരു ഭാഷാ പഠന ഡെക്ക് സൃഷ്ടിച്ച് പഠിതാക്കൾക്കായി ക്രമീകരിക്കുക.",
    editDeckTitle: "ഡെക്ക് എഡിറ്റ് ചെയ്യുക",
    editDeckSubtitle: "നിങ്ങളുടെ ഡെക്ക് വിവരങ്ങൾ അപ്ഡേറ്റ് ചെയ്ത് ഫ്ലാഷ് കാർഡുകൾ കൈകാര്യം ചെയ്യുക.",
    createDeckSec1Title: "ഡെക്ക് വിവരങ്ങൾ",
    createDeckTitleLabel: "ഡെക്ക് ശീർഷകം",
    createDeckTitlePlaceholder: "ഉദാ: ദൈനംദിന സംഭാഷണങ്ങൾ",
    createDeckDescLabel: "വിവരണം",
    createDeckDescPlaceholder: "പഠിതാക്കൾ ഇതിൽ എന്താണ് പഠിക്കുന്നതെന്ന വിവരണം...",
    createDeckSec2Title: "ഭാഷയും നിലവാരവും",
    createDeckSec2Desc: "ഈ ഡെക്കിനായുള്ള ഭാഷയും നിലവാരവും തിരഞ്ഞെടുക്കുക.",
    createDeckLangLabel: "ഭാഷ",
    createDeckLangSelectPrompt: "ഭാഷ തിരഞ്ഞെടുക്കുക",
    createDeckChooseLangHint: "ഈ ഡെക്ക് പഠിപ്പിക്കുന്ന ഭാഷ.",
    createDeckTrackLabel: "നിലവാരം / ട്രാക്ക്",
    createDeckTrackSelectPrompt: "നിലവാരം തിരഞ്ഞെടുക്കുക",
    createDeckChooseTrackHint: "പഠിതാക്കൾക്കുള്ള നിലവാരം.",
    createDeckSec3Title: "ഡെക്ക് ക്രമീകരണങ്ങൾ",
    createDeckSec3Desc: "ഈ ഡെക്കിന്റെ ദൃശ്യപരതയും ശേഷിയും ക്രമീകരിക്കുക.",
    createDeckVisibilityLabel: "ദൃശ്യപരത",
    createDeckMakePublic: "പബ്ലിക്",
    createDeckPublicHint: "പബ്ലിക് ഡെക്കുകൾ എല്ലാ പഠിതാക്കൾക്കും കാണാം.",
    createDeckCapacityLabel: "ശേഷി",
    createDeckCapacityHint: "ഈ ഡെക്കിൽ ഉൾക്കൊള്ളാൻ കഴിയുന്ന പരമാവധി കാർഡുകൾ.",
    createDeckSec4Title: "ഫ്ലാഷ് കാർഡുകൾ",
    createDeckSec4Desc: "ഇപ്പോൾ തന്നെ കാർഡുകൾ ചേർക്കുക, അല്ലെങ്കിൽ പിന്നീട് ചേർക്കാം.",
    createDeckAddCardHeader: "കാർഡ് ചേർക്കുക",
    createDeckFrontLabel: "ചോദ്യം / മുൻഭാഗം",
    createDeckFrontPlaceholder: "ഉദാ: How are you doing?",
    createDeckBackLabel: "ഉത്തരം / പിൻഭാഗം",
    createDeckBackPlaceholder: "ഉദാ: സുഖമാണോ?",
    createDeckAddCardBtn: "+ കാർഡ് ചേർക്കുക",
    createDeckCardsListTitle: "ഡെക്ക് കാർഡുകൾ",
    createDeckRemoveCard: "നീക്കം ചെയ്യുക",
    createDeckCancelBtn: "റദ്ദാക്കുക",
    createDeckUpdating: "അപ്ഡേറ്റ് ചെയ്യുന്നു...",
    createDeckSubmitting: "ഉണ്ടാക്കുന്നു...",
    createDeckUpdateBtn: "ഡെക്ക് അപ്ഡേറ്റ് ചെയ്യുക",
    createDeckSubmitBtn: "ഡെക്ക് ഉണ്ടാക്കുക",

    // Study Session / Flashcard Player
    studySessionTitle: "പഠന സെഷൻ",
    studyBackToDecks: "ഡെക്കുകളിലേക്ക് മടങ്ങുക",
    studyExitReview: "പുറത്തുകടക്കുക",
    studyFlipCard: "കാർഡ് മറിക്കുക",
    studyShowAnswer: "ഉത്തരം കാണിക്കുക",
    studyNext: "അടുത്തത്",
    studyPrevious: "മുൻപത്തേത്",
    studyCardProgress: (current, total) => `കാർഡ് ${current} / ${total}`,
    studyWhatDoesThisMean: "ഇതിന്റെ അർത്ഥം എന്താണ്?",
    studyHowWellDidYouKnow: "ഇത് നിങ്ങൾക്ക് എത്രത്തോളം ഓർമ്മയുണ്ടായിരുന്നു?",
    studyAnswer: "ഉത്തരം",
    studyPronunciation: "ഉച്ചാരണം:",
    studyExample: "ഉദാഹരണം:",
    studyRatePrompt: "ഇത് എത്ര നന്നായി ഓർക്കുന്നു?",
    studyAgain: "വീണ്ടും",
    studyAgainDesc: "ഓർമ്മയില്ലായിരുന്നു.",
    studyHard: "പ്രയാസം",
    studyHardDesc: "ഓർമ്മവന്നു, പക്ഷേ ബുദ്ധിമുട്ടായിരുന്നു.",
    studyGood: "നല്ലത്",
    studyGoodDesc: "ശരിയായി ഓർമ്മവന്നു.",
    studyEasy: "എളുപ്പം",
    studyEasyDesc: "വളരെ എളുപ്പത്തിൽ ഓർത്തു.",
    studyWellDone: "അഭിനന്ദനങ്ങൾ!",
    studyGreatWork: "മികച്ച പ്രവർത്തനം!",
    studySessionComplete: "സെഷൻ പൂർത്തിയായി",
    studyCardsReviewed: "പരിശോധിച്ച കാർഡുകൾ",
    studyAccuracy: "കൃത്യത",
    studyStudyAgain: "വീണ്ടും പഠിക്കുക",
    studyFinish: "പൂർത്തിയാക്കുക",
    studyBackToDashboard: "ഡാഷ്‌ബോർഡിലേക്ക് മടങ്ങുക",
    studyPromptLabel: "ചോദ്യം",
    studyAnswerLabel: "ഉത്തരം",
    studyMastered: "മാസ്റ്റർ ചെയ്തവ",
    studyLearning: "പഠിക്കുന്നത്",
    studyNew: "പുതിയത്",

    // Progress & Analytics
    progressTitle: "പുരോഗതി",
    progressSubtitle: "നിങ്ങൾ എന്താണ് പഠിച്ചത്, എത്രത്തോളം പൂർത്തിയാക്കി എന്ന് പരിശോധിക്കുക.",
    progressOverallTitle: (pct) => `മൊത്തത്തിലുള്ള പഠന പുരോഗതി — ${pct}%`,
    progressOverallDesc: "തിരഞ്ഞെടുത്ത പഠന ഉള്ളടക്കത്തിലെ നിങ്ങളുടെ മൊത്തത്തിലുള്ള പൂർത്തീകരണം.",
    progressLearned: "പഠിച്ചവ:",
    progressMastered: "മാസ്റ്റർ ചെയ്തവ:",
    progressNeedPractice: "പരിശീലനം വേണം:",
    progressDeckProgress: "ഡെക്ക് പുരോഗതി",
    progressRecentActivity: "സമീപകാല പ്രവർത്തനം",
    progressDayStreak: "തുടർച്ചയായ ദിവസങ്ങൾ",
    analyticsTitle: "അനലിറ്റിക്സ്",
    analyticsSubtitle: "നിങ്ങളുടെ പഠന പ്രവർത്തനവും പ്രകടനവും ഒറ്റനോട്ടത്തിൽ",
    analyticsCardsStudied: "പഠിച്ച കാർഡുകൾ",
    analyticsStudyTime: "പഠന സമയം",
    analyticsAccuracy: "കൃത്യത",
    analyticsStudyActivity: "പഠന പ്രവർത്തനം",
    analyticsLast7Days: "കഴിഞ്ഞ 7 ദിവസങ്ങൾ (തിങ്കൾ - ഞായർ)",
    analyticsRetention: "റീട്ടെൻഷൻ സ്കോർ",
    analyticsDaily: "പ്രതിദിനം",
    analyticsWeekly: "പ്രതിവാരം",
    analyticsMonthly: "പ്രതിമാസം",
    analyticsStreak: "സ്ട്രേക്ക്",
    analyticsMilestones: "നേട്ടങ്ങളും നാഴികക്കല്ലുകളും",
    analyticsCompletion: "പൂർത്തീകരണം",

    // Languages
    languagesTitle: "എന്റെ ഭാഷകൾ",
    languagesSubtitle: "നിങ്ങൾ പഠിക്കുന്ന ഭാഷകൾ കൈകാര്യം ചെയ്യുക.",
    languagesCurrentLearning: "നിലവിലെ പഠന ഭാഷ",
    languagesCurrentlyLearning: (lang) => `നിങ്ങൾ ഇപ്പോൾ ${lang} പഠിക്കുന്നു`,
    languagesAddLanguage: "ഭാഷ ചേർക്കുക",
    languagesContinue: "തുടരുക",
    languagesAllLanguages: "മറ്റ് പഠന ഭാഷകൾ",
    languagesNativeNotice: "മാതൃഭാഷ (UI നിയന്ത്രിക്കുന്നു)",

    // Common
    commonCancel: "റദ്ദാക്കുക",
    commonSave: "സംരക്ഷിക്കുക",
    commonDelete: "ഇല്ലാതാക്കുക",
    commonEdit: "എഡിറ്റ്",
    commonClose: "അടയ്ക്കുക",
    commonBack: "പിന്നിലേക്ക്",
    commonLoading: "ലോഡുചെയ്യുന്നു...",
    commonRetry: "വീണ്ടും ശ്രമിക്കുക",
    commonViewAll: "എല്ലാം കാണുക",
  },

  hi: {
    // Navbar & Header
    navDashboard: "डैशबोर्ड",
    navDecks: "मेरे डेक",
    navStudy: "अध्ययन",
    navStudyActive: "सक्रिय",
    navProgress: "प्रगति",
    navAnalytics: "विश्लेषण",
    navLanguages: "भाषाएं",
    navSettings: "सेटिंग्स",
    navLogout: "लॉग आउट",
    navGreeting: (name) => `नमस्ते, ${name}!`,
    navLogin: "लॉग इन करें",
    navRegister: "पंजीकरण करें",
    navSearchPlaceholder: "डेक, भाषाएं या कुछ भी खोजें...",
    navKeepGoing: "जारी रखें,",
    navProfile: "प्रोफ़ाइल",
    navThemeDark: "डार्क थीम",
    navThemeLight: "लाइट थीम",
    navLearnerSpace: "लर्नर स्पेस",
    navLearningBadge: "सीख रहे हैं:",
    navUiLang: "UI भाषा",
    navQuote: "“एक नई भाषा एक नई दुनिया है।”",

    // Dashboard
    dashWelcome: (name) => `नमस्ते, ${name}!`,
    dashSubtitle: "अपनी भाषा सीखने की यात्रा में आपका पुनः स्वागत है।",
    dashGreetingMorning: (name) => `शुभ प्रभात, ${name} ✨`,
    dashGreetingAfternoon: (name) => `शुभ दोपहर, ${name} ✨`,
    dashGreetingEvening: (name) => `शुभ संध्या, ${name} ✨`,
    dashTotalDecks: "कुल डेक",
    dashTotalFlashcards: "कुल फ्लैशकार्ड",
    dashMasteredCards: "महारत हासिल कार्ड",
    dashDailyStreak: "दैनिक स्ट्रीक",
    dashRetentionScore: "स्मरण स्कोर",
    dashDueCount: "समीक्षा के लिए शेष",
    dashStartLearning: "सीखना शुरू करें",
    dashViewMyDecks: "मेरे डेक देखें",
    dashCreateDeck: "+ नया डेक बनाएं",
    dashLessonsInProgress: "प्रगति पर पाठ",
    dashLessonsComplete: "पूर्ण पाठ",
    dashLessonsUpcoming: "आगामी पाठ",
    dashStudyProgress: "आपकी अध्ययन प्रगति",
    dashContinueWhere: "जहां छोड़ा था वहीं से जारी रखें",
    dashRecentDecks: "हाल के डेक",
    dashViewAllDecks: "सभी डेक देखें →",
    dashTracksManaged: "प्रबंधित ट्रैक",
    dashAvgAccuracy: "औसत सटीकता",
    dashCardsStudied: "अध्ययन किए गए कार्ड",
    dashAccuracy: "सटीकता",
    dashMastered: "महारत हासिल",
    dashDueForReview: "समीक्षा हेतु",
    dashStreakDays: (n) => `${n} दिन`,

    // Decks
    decksTitle: "मेरे अध्ययन डेक",
    decksSubtitle: "अपने भाषा सीखने के डेक बनाएं, प्रबंधित करें और अध्ययन करें।",
    decksCreateBtn: "+ नया डेक बनाएं",
    decksStudyNow: "अभी अध्ययन करें",
    decksManageCards: "कार्ड प्रबंधित करें",
    decksEdit: "संपादित करें",
    decksDelete: "हटाएं",
    decksClone: "क्लोन",
    decksEmptyTitle: "अभी कोई अध्ययन डेक नहीं है",
    decksEmptyLead: "कोई डेक नहीं मिला",
    decksEmptyDesc: "सीखना शुरू करने के लिए एक डेक बनाएं।",
    decksCreateFirst: "अपना पहला डेक बनाएं",
    decksLoading: "डेक लोड हो रहे हैं...",
    decksErrorTitle: "डेक लोड करने में असमर्थ",
    decksRetry: "पुनः प्रयास करें",
    decksPublicBadge: "सार्वजनिक",
    decksPrivateBadge: "निजी",
    decksCardCount: (n) => `${n} कार्ड`,
    decksLanguageTrackLabel: "भाषा ट्रैक",
    decksLevelLabel: "स्तर",
    decksSearchPlaceholder: "डेक खोजें...",
    decksFilterAll: "सभी स्तर",
    decksFilterBeginner: "शुरुआती",
    decksFilterIntermediate: "मध्यम",
    decksFilterAdvanced: "उन्नत",

    // Create / Edit Deck
    createDeckTitle: "नया डेक बनाएं",
    createDeckSubtitle: "एक भाषा सीखने का डेक बनाएं और शिक्षार्थियों के लिए सामग्री व्यवस्थित करें।",
    editDeckTitle: "डेक संपादित करें",
    editDeckSubtitle: "अपने डेक विवरण अपडेट करें और इसके फ्लैशकार्ड प्रबंधित करें।",
    createDeckSec1Title: "डेक जानकारी",
    createDeckTitleLabel: "डेक शीर्षक",
    createDeckTitlePlaceholder: "उदा. दैनिक बातचीत",
    createDeckDescLabel: "विवरण",
    createDeckDescPlaceholder: "शिक्षार्थी इस डेक में क्या सीखेंगे इसका संक्षिप्त विवरण...",
    createDeckSec2Title: "भाषा और स्तर",
    createDeckSec2Desc: "इस डेक के लिए लक्षित भाषा और स्तर चुनें।",
    createDeckLangLabel: "भाषा",
    createDeckLangSelectPrompt: "भाषा चुनें",
    createDeckChooseLangHint: "यह डेक जो भाषा सिखाता है।",
    createDeckTrackLabel: "स्तर / ट्रैक",
    createDeckTrackSelectPrompt: "स्तर चुनें",
    createDeckChooseTrackHint: "शिक्षार्थियों के लिए दक्षता स्तर।",
    createDeckSec3Title: "डेक सेटिंग्स",
    createDeckSec3Desc: "इस डेक के लिए दृश्यता और क्षमता कॉन्फ़िगर करें।",
    createDeckVisibilityLabel: "दृश्यता",
    createDeckMakePublic: "सार्वजनिक",
    createDeckPublicHint: "सार्वजनिक डेक सभी नामांकित शिक्षार्थियों द्वारा देखे जा सकते हैं।",
    createDeckCapacityLabel: "क्षमता",
    createDeckCapacityHint: "इस डेक में अधिकतम फ्लैशकार्ड की संख्या।",
    createDeckSec4Title: "फ्लैशकार्ड (वैकल्पिक)",
    createDeckSec4Desc: "अभी कार्ड जोड़ें, या बाद में जोड़ सकते हैं।",
    createDeckAddCardHeader: "कार्ड जोड़ें",
    createDeckFrontLabel: "प्रश्न / सामने",
    createDeckFrontPlaceholder: "उदा. How are you doing?",
    createDeckBackLabel: "उत्तर / पीछे",
    createDeckBackPlaceholder: "उदा. आप कैसे हैं?",
    createDeckAddCardBtn: "+ कार्ड जोड़ें",
    createDeckCardsListTitle: "डेक कार्ड",
    createDeckRemoveCard: "हटाएं",
    createDeckCancelBtn: "रद्द करें",
    createDeckUpdating: "अपडेट हो रहा है...",
    createDeckSubmitting: "बनाया जा रहा है...",
    createDeckUpdateBtn: "डेक अपडेट करें",
    createDeckSubmitBtn: "डेक बनाएं",

    // Study Session / Flashcard Player
    studySessionTitle: "अध्ययन सत्र",
    studyBackToDecks: "डेक पर वापस जाएं",
    studyExitReview: "समीक्षा से बाहर निकलें",
    studyFlipCard: "कार्ड पलटें",
    studyShowAnswer: "उत्तर दिखाएं",
    studyNext: "अगला",
    studyPrevious: "पिछला",
    studyCardProgress: (current, total) => `कार्ड ${current} / ${total}`,
    studyWhatDoesThisMean: "इसका क्या अर्थ है?",
    studyHowWellDidYouKnow: "आप इसे कितना अच्छी तरह जानते थे?",
    studyAnswer: "उत्तर",
    studyPronunciation: "उच्चारण:",
    studyExample: "उदाहरण:",
    studyRatePrompt: "आप इसे कितना अच्छी तरह जानते थे?",
    studyAgain: "फिर से",
    studyAgainDesc: "मुझे याद नहीं रहा।",
    studyHard: "कठिन",
    studyHardDesc: "याद था, लेकिन मुश्किल था।",
    studyGood: "अच्छा",
    studyGoodDesc: "सामान्य रूप से याद था।",
    studyEasy: "आसान",
    studyEasyDesc: "बहुत आसानी से याद आ गया।",
    studyWellDone: "शाबाश!",
    studyGreatWork: "शानदार काम!",
    studySessionComplete: "सत्र पूर्ण",
    studyCardsReviewed: "समीक्षा किए गए कार्ड",
    studyAccuracy: "सटीकता",
    studyStudyAgain: "फिर से अध्ययन करें",
    studyFinish: "समाप्त करें",
    studyBackToDashboard: "डैशबोर्ड पर वापस जाएं",
    studyPromptLabel: "प्रश्न",
    studyAnswerLabel: "उत्तर",
    studyMastered: "महारत हासिल",
    studyLearning: "सीख रहे हैं",
    studyNew: "नया",

    // Progress & Analytics
    progressTitle: "प्रगति",
    progressSubtitle: "आपने क्या सीखा, कितना पूरा किया और अपनी सीखने की गतिविधि को ट्रैक करें।",
    progressOverallTitle: (pct) => `समग्र शिक्षण प्रगति — ${pct}%`,
    progressOverallDesc: "चयनित शिक्षण सामग्री में आपका समग्र समापन।",
    progressLearned: "सीखा:",
    progressMastered: "महारत हासिल:",
    progressNeedPractice: "अभ्यास की आवश्यकता:",
    progressDeckProgress: "डेक प्रगति",
    progressRecentActivity: "हाल की गतिविधि",
    progressDayStreak: "दिनों की स्ट्रीक",
    analyticsTitle: "विश्लेषण",
    analyticsSubtitle: "आपकी सीखने की गतिविधि और प्रदर्शन एक नज़र में",
    analyticsCardsStudied: "अध्ययन किए गए कार्ड",
    analyticsStudyTime: "अध्ययन समय",
    analyticsAccuracy: "सटीकता",
    analyticsStudyActivity: "अध्ययन गतिविधि",
    analyticsLast7Days: "पिछले 7 दिन (सोम - रवि)",
    analyticsRetention: "स्मरण स्कोर",
    analyticsDaily: "दैनिक",
    analyticsWeekly: "साप्ताहिक",
    analyticsMonthly: "मासिक",
    analyticsStreak: "स्ट्रीक",
    analyticsMilestones: "उपलब्धियां और मील के पत्थर",
    analyticsCompletion: "पूर्णता",

    // Languages
    languagesTitle: "मेरी भाषाएं",
    languagesSubtitle: "जिन भाषाओं को आप सीख रहे हैं उन्हें प्रबंधित करें और अपनी सीखने की यात्रा जारी रखें।",
    languagesCurrentLearning: "वर्तमान सीखने की भाषा",
    languagesCurrentlyLearning: (lang) => `आप वर्तमान में ${lang} सीख रहे हैं`,
    languagesAddLanguage: "भाषा जोड़ें",
    languagesContinue: "जारी रखें",
    languagesAllLanguages: "अन्य सीखने की भाषाएं",
    languagesNativeNotice: "मातृभाषा (UI नियंत्रण)",

    // Common
    commonCancel: "रद्द करें",
    commonSave: "सहेजें",
    commonDelete: "हटाएं",
    commonEdit: "संपादित करें",
    commonClose: "बंद करें",
    commonBack: "वापस",
    commonLoading: "लोड हो रहा है...",
    commonRetry: "पुनः प्रयास करें",
    commonViewAll: "सभी देखें",
  },
};

/**
 * Creates a translator function that supports both:
 * - t.key
 * - t("key", fallback)
 * - automatic English fallback if key missing in target language
 */
export function createTranslator(langCode) {
  const code = normalizeLangCode(langCode);
  const dict = translations[code] || translations.en;
  const fallbackDict = translations.en;

  const getNested = (obj, path) => {
    if (!obj || !path) return undefined;
    const parts = path.split(".");
    let cur = obj;
    for (const p of parts) {
      if (cur && typeof cur === "object" && p in cur) {
        cur = cur[p];
      } else {
        return undefined;
      }
    }
    return cur;
  };

  const fn = (key, fallback) => {
    if (!key) return "";
    let val = dict[key] !== undefined ? dict[key] : fallbackDict[key];
    if (val === undefined && typeof key === "string" && key.includes(".")) {
      val = getNested(dict, key) !== undefined ? getNested(dict, key) : getNested(fallbackDict, key);
    }
    if (val !== undefined) return val;
    return fallback !== undefined ? fallback : key;
  };

  return new Proxy(fn, {
    get(target, prop) {
      if (typeof prop !== "string") return undefined;
      if (prop in target) return target[prop];
      const val = dict[prop] !== undefined ? dict[prop] : fallbackDict[prop];
      return val !== undefined ? val : "";
    },
  });
}

/**
 * React hook for localization across all Learner components.
 */
export function useLanguage() {
  const reduxUser = useSelector((state) => state.auth?.user);

  const [currentCode, setCurrentCode] = useState(() => {
    return getStoredUiLanguage();
  });

  useEffect(() => {
    if (!localStorage.getItem("langloop_ui_language")) {
      const detected = getStoredUiLanguage();
      setCurrentCode(detected);
    }
  }, [reduxUser]);

  useEffect(() => {
    const handleUiChange = (event) => {
      const detail = event?.detail;
      const code = typeof detail === "object" ? detail?.code : detail;
      setCurrentCode(normalizeLangCode(code || getStoredUiLanguage()));
    };

    window.addEventListener("langloop_ui_lang_change", handleUiChange);
    window.addEventListener("langloop_language_change", handleUiChange);
    window.addEventListener("storage", handleUiChange);

    return () => {
      window.removeEventListener("langloop_ui_lang_change", handleUiChange);
      window.removeEventListener("langloop_language_change", handleUiChange);
      window.removeEventListener("storage", handleUiChange);
    };
  }, []);

  const langObj = getLanguageObject(currentCode);
  const t = createTranslator(currentCode);

  const setUiLanguage = useCallback((codeOrName) => {
    const code = normalizeLangCode(codeOrName);
    setStoredUiLanguage(code);
    setCurrentCode(code);
  }, []);

  const setNativeLanguage = useCallback(
    (lang) => {
      setStoredNativeLanguage(lang);
    },
    []
  );

  const nativeLanguage =
    reduxUser?.nativeLanguage ||
    localStorage.getItem("langloop_native_language") ||
    "English";

  return {
    language: langObj.name,
    languageCode: currentCode,
    uiLanguage: currentCode,
    selectedUiLanguage: currentCode,
    nativeLanguage,
    languageName: langObj.name,
    nativeName: langObj.nativeName,
    flag: langObj.flag,
    isTamil: currentCode === "ta",
    isEnglish: currentCode === "en",
    isMalayalam: false,
    isHindi: false,
    t,
    setUiLanguage,
    setNativeLanguage,
    setLanguage: setUiLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    supportedUiLanguages: SUPPORTED_LANGUAGES,
    learningLanguage: getStoredLearningLanguage(),
  };
}

export default useLanguage;
