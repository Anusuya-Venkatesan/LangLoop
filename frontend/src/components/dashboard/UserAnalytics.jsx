import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import { useLanguage } from "../../utils/translations";
import mountainLakeBg from "../../assets/images/mountain_lake_study.jpg";
import "./UserAnalytics.css";

/**
 * Parses dates serialized by Spring Boot / Jackson:
 * - ISO strings ("2026-09-12T10:30:00")
 * - Number arrays ([2026, 9, 12, 10, 30, 0])
 * - Epoch timestamps
 */
function parseDateSafe(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return new Date(
      raw[0],
      (raw[1] || 1) - 1,
      raw[2] || 1,
      raw[3] || 0,
      raw[4] || 0,
      raw[5] || 0
    );
  }
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Calculates duration in seconds for a study session.
 * Uses endTime - startTime when valid, or estimates 45s per card reviewed.
 */
function getSessionDurationSeconds(session) {
  if (!session) return 0;

  const start = parseDateSafe(session.startTime);
  const end = parseDateSafe(session.endTime);

  if (start && end && end.getTime() > start.getTime()) {
    const diffSeconds = Math.floor((end.getTime() - start.getTime()) / 1000);
    // Reasonable threshold: 10s to 4 hours
    if (diffSeconds >= 10 && diffSeconds <= 4 * 3600) {
      return diffSeconds;
    }
  }

  const cards =
    session.cardsReviewed ||
    session.totalCardsReviewed ||
    (session.correctAnswers ? Number(session.correctAnswers) : 0);

  if (cards > 0) {
    return cards * 45;
  }

  return 60; // 1 minute default baseline for an empty recorded session
}

/**
 * Formats seconds into "Xh Ym" or "Ym" (or "0m" if 0).
 */
function formatSecondsToDuration(seconds) {
  const sec = Math.max(0, Math.floor(seconds || 0));
  if (sec === 0) return "0m";

  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);

  if (h > 0) {
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${Math.max(1, m)}m`;
}

/**
 * Formats hours into human-readable string.
 */
function formatHoursRemaining(hoursRemaining) {
  const hrs = Math.max(0, hoursRemaining || 0);
  if (hrs <= 0) return "0 hours remaining";

  if (hrs < 1) {
    const mins = Math.round(hrs * 60);
    return `${mins} minute${mins === 1 ? "" : "s"} remaining`;
  }

  const rounded = Math.round(hrs * 10) / 10;
  return `${rounded} hour${rounded === 1 ? "" : "s"} remaining`;
}

/**
 * Returns Monday 00:00:00 to Sunday 23:59:59 for a given offset from current week.
 * offsetWeeks = 0: current week
 * offsetWeeks = -1: last week
 */
function getCalendarWeekBoundaries(offsetWeeks = 0) {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sun, 1 is Mon...
  const monOffset = (dayOfWeek + 6) % 7;

  const refDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - monOffset + offsetWeeks * 7
  );

  const monday = new Date(
    refDate.getFullYear(),
    refDate.getMonth(),
    refDate.getDate(),
    0,
    0,
    0,
    0
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
    23,
    59,
    59,
    999
  );

  return { start: monday, end: sunday };
}

/**
 * Returns start and end for calendar month with offset.
 * offsetMonths = 0: current month
 * offsetMonths = -1: last month
 */
function getCalendarMonthBoundaries(offsetMonths = 0) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + offsetMonths;

  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

  return { start, end };
}

export default function UserAnalytics() {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const { isTamil } = useLanguage();

  // Retrieve authenticated username for goal keying
  const currentUsername = useMemo(() => {
    let resolved =
      reduxUser?.username ||
      reduxUser?.fullName ||
      reduxUser?.name ||
      localStorage.getItem("username") ||
      "";
    if (!resolved) {
      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        resolved = u.username || u.fullName || u.name || "";
      } catch (e) {}
    }
    return resolved || "learner";
  }, [reduxUser]);

  // Primary state
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({});
  const [sessions, setSessions] = useState([]);
  const [retentionMetrics, setRetentionMetrics] = useState([]);
  const [decks, setDecks] = useState([]);

  // Trend view toggle: "weekly" | "monthly"
  const [trendView, setTrendView] = useState("weekly");

  // Weekly Goal configuration
  const goalStorageKey = useMemo(
    () => `langloop_weekly_goal_${currentUsername}`,
    [currentUsername]
  );
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(() => {
    const saved = localStorage.getItem(goalStorageKey);
    if (saved !== null && !isNaN(Number(saved))) {
      return Number(saved);
    }
    return 10; // Sensible default: 10 hours
  });

  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoalInput, setTempGoalInput] = useState(10);
  const [activeTooltipDay, setActiveTooltipDay] = useState(null);

  // Controlled data loader
  const loadAnalyticsData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError("");

    try {
      const [pResult, sResult, rResult, dResult] = await Promise.allSettled([
        api.get("/analytics/progress"),
        api.get("/study/sessions"),
        api.get("/retention"),
        api.get("/decks"),
      ]);

      const allFailed = [pResult, sResult, rResult, dResult].every(
        (r) => r.status === "rejected"
      );
      if (allFailed) {
        throw new Error("Unable to load analytics. Please try again.");
      }

      // 1. Progress stats
      let pData = {};
      if (pResult.status === "fulfilled") {
        pData = pResult.value?.data || {};
      }
      setStats(pData);

      // 2. Study sessions
      let sList = [];
      if (sResult.status === "fulfilled") {
        const raw = sResult.value?.data;
        sList = Array.isArray(raw) ? raw : raw?.sessions || [];
      } else {
        // Fallback to /study
        try {
          const fallbackRes = await api.get("/study");
          const allList = Array.isArray(fallbackRes?.data) ? fallbackRes.data : [];
          const curId = reduxUser?.id || reduxUser?.userId;
          const curUser = reduxUser?.username;
          sList = allList.filter((s) => {
            if (!s?.user) return true;
            if (curId && s.user.id === curId) return true;
            if (curUser && s.user.username === curUser) return true;
            return false;
          });
        } catch (e) {
          sList = [];
        }
      }
      setSessions(sList);

      // 3. Retention metrics
      let rList = [];
      if (rResult.status === "fulfilled") {
        rList = Array.isArray(rResult.value?.data) ? rResult.value.data : [];
      }
      setRetentionMetrics(rList);

      // 4. Decks
      let dList = [];
      if (dResult.status === "fulfilled") {
        const rawDecks = dResult.value?.data;
        dList = Array.isArray(rawDecks) ? rawDecks : rawDecks?.decks || [];
      }
      setDecks(dList);
    } catch (err) {
      console.error("Failed to load user analytics:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load analytics. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [reduxUser]);

  useEffect(() => {
    loadAnalyticsData();
    try {
      if (
        typeof window !== "undefined" &&
        typeof window.scrollTo === "function" &&
        process.env.NODE_ENV !== "test"
      ) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {}
  }, [loadAnalyticsData]);

  // Safe collections
  const safeSessions = useMemo(
    () => (Array.isArray(sessions) ? sessions : []),
    [sessions]
  );
  const safeMetrics = useMemo(
    () => (Array.isArray(retentionMetrics) ? retentionMetrics : []),
    [retentionMetrics]
  );
  const safeDecks = useMemo(
    () => (Array.isArray(decks) ? decks : []),
    [decks]
  );

  // ---------------------------------------------------------------------------
  // KPI 1: Study Time (Total, This Week, Last Week, Comparison)
  // ---------------------------------------------------------------------------
  const studyTimeMetrics = useMemo(() => {
    let totalSeconds = 0;
    safeSessions.forEach((s) => {
      totalSeconds += getSessionDurationSeconds(s);
    });

    const thisWeekRange = getCalendarWeekBoundaries(0);
    const lastWeekRange = getCalendarWeekBoundaries(-1);

    let thisWeekSeconds = 0;
    let lastWeekSeconds = 0;

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      if (sDate >= thisWeekRange.start && sDate <= thisWeekRange.end) {
        thisWeekSeconds += dur;
      } else if (sDate >= lastWeekRange.start && sDate <= lastWeekRange.end) {
        lastWeekSeconds += dur;
      }
    });

    let comparisonText = "";
    let comparisonType = "neutral"; // "positive" | "negative" | "neutral"

    if (lastWeekSeconds === 0) {
      if (thisWeekSeconds > 0) {
        comparisonText = "New this week";
        comparisonType = "positive";
      } else {
        comparisonText = "0m this week";
        comparisonType = "neutral";
      }
    } else {
      const diffPct = Math.round(
        ((thisWeekSeconds - lastWeekSeconds) / lastWeekSeconds) * 100
      );
      if (diffPct > 0) {
        comparisonText = `+${diffPct}% from last week`;
        comparisonType = "positive";
      } else if (diffPct < 0) {
        comparisonText = `${diffPct}% from last week`;
        comparisonType = "negative";
      } else {
        comparisonText = "Same as last week";
        comparisonType = "neutral";
      }
    }

    return {
      totalSeconds,
      formattedTotal: formatSecondsToDuration(totalSeconds),
      thisWeekSeconds,
      formattedThisWeek: formatSecondsToDuration(thisWeekSeconds),
      lastWeekSeconds,
      formattedLastWeek: formatSecondsToDuration(lastWeekSeconds),
      comparisonText,
      comparisonType,
    };
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // KPI 2: Cards Studied & Mastered
  // ---------------------------------------------------------------------------
  const cardsMetrics = useMemo(() => {
    let totalReviewed = 0;
    safeSessions.forEach((s) => {
      totalReviewed +=
        s.cardsReviewed ||
        s.totalCardsReviewed ||
        (s.correctAnswers ? Number(s.correctAnswers) : 0);
    });

    if (totalReviewed === 0 && stats?.totalFlashcards > 0 && stats?.completedSessions > 0) {
      totalReviewed = stats.completedSessions * 10;
    }

    let mastered = 0;
    if (safeMetrics.length > 0) {
      mastered = safeMetrics.filter((m) => {
        const lvl = (m?.masteryLevel || "").toUpperCase();
        const score = m?.retentionScore || 0;
        return lvl === "MASTERED" || score >= 80;
      }).length;
    } else if (stats?.masteredCards !== undefined && stats?.masteredCards !== null) {
      mastered = stats.masteredCards;
    }

    return {
      totalReviewed,
      masteredCount: mastered,
    };
  }, [safeSessions, safeMetrics, stats]);

  // ---------------------------------------------------------------------------
  // KPI 3: Accuracy
  // ---------------------------------------------------------------------------
  const accuracyMetrics = useMemo(() => {
    let totalCorrect = 0;
    let totalReviewed = 0;
    let sessionAccuracySum = 0;
    let sessionAccuracyCount = 0;

    safeSessions.forEach((s) => {
      const reviewed =
        s.cardsReviewed ||
        s.totalCardsReviewed ||
        (s.correctAnswers ? Number(s.correctAnswers) : 0);
      const correct = s.correctAnswers || s.score || 0;

      totalReviewed += reviewed;
      totalCorrect += correct;

      if (s.accuracyRate !== null && s.accuracyRate !== undefined && !isNaN(Number(s.accuracyRate))) {
        sessionAccuracySum += Number(s.accuracyRate);
        sessionAccuracyCount += 1;
      }
    });

    let overallAccuracyPct = 0;
    if (totalReviewed > 0) {
      overallAccuracyPct = Math.min(
        100,
        Math.max(0, Math.round((totalCorrect / totalReviewed) * 100))
      );
    } else if (sessionAccuracyCount > 0) {
      overallAccuracyPct = Math.min(
        100,
        Math.max(0, Math.round(sessionAccuracySum / sessionAccuracyCount))
      );
    } else if (stats?.retentionScore && !isNaN(Number(stats.retentionScore))) {
      overallAccuracyPct = Math.min(100, Math.max(0, Math.round(stats.retentionScore)));
    }

    return {
      percentage: overallAccuracyPct,
      formatted: `${overallAccuracyPct}%`,
      totalCorrect,
      totalReviewed,
    };
  }, [safeSessions, stats]);

  // ---------------------------------------------------------------------------
  // 4. Study Activity — Last 7 Days (Mon - Sun, Real Data Only)
  // ---------------------------------------------------------------------------
  const studyActivityDays = useMemo(() => {
    const thisWeekRange = getCalendarWeekBoundaries(0);
    const monday = thisWeekRange.start;
    const now = new Date();

    const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const dayNames = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    const days = [];
    for (let i = 0; i < 7; i++) {
      const dateObj = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + i
      );
      const isToday =
        dateObj.getDate() === now.getDate() &&
        dateObj.getMonth() === now.getMonth() &&
        dateObj.getFullYear() === now.getFullYear();

      days.push({
        id: dayLabels[i],
        label: dayLabels[i],
        fullName: dayNames[i],
        dateFormatted: dateObj.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        dateObj,
        isToday,
        studySeconds: 0,
        cardsStudied: 0,
      });
    }

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      const cards =
        s.cardsReviewed ||
        s.totalCardsReviewed ||
        (s.correctAnswers ? Number(s.correctAnswers) : 0);

      days.forEach((dayItem) => {
        if (
          sDate.getDate() === dayItem.dateObj.getDate() &&
          sDate.getMonth() === dayItem.dateObj.getMonth() &&
          sDate.getFullYear() === dayItem.dateObj.getFullYear()
        ) {
          dayItem.studySeconds += dur;
          dayItem.cardsStudied += cards;
        }
      });
    });

    const maxSeconds = Math.max(...days.map((d) => d.studySeconds), 1800); // minimum scale: 30m

    return days.map((d) => {
      const heightPct =
        d.studySeconds > 0
          ? Math.min(100, Math.max(12, Math.round((d.studySeconds / maxSeconds) * 100)))
          : 0;

      return {
        ...d,
        heightPct,
        formattedTime: formatSecondsToDuration(d.studySeconds),
      };
    });
  }, [safeSessions]);

  // ---------------------------------------------------------------------------
  // 5. Weekly / Monthly Learning Trend
  // ---------------------------------------------------------------------------
  const trendData = useMemo(() => {
    if (trendView === "weekly") {
      const thisW = studyTimeMetrics.thisWeekSeconds;
      const lastW = studyTimeMetrics.lastWeekSeconds;

      let improvementValue = 0;
      let statusLabel = "";
      let isPositive = true;

      if (lastW === 0) {
        if (thisW > 0) {
          statusLabel = "New this week";
          improvementValue = 100;
          isPositive = true;
        } else {
          statusLabel = "No study activity recorded";
          improvementValue = 0;
          isPositive = false;
        }
      } else {
        improvementValue = Math.round(((thisW - lastW) / lastW) * 100);
        if (improvementValue > 0) {
          statusLabel = `+${improvementValue}% improvement`;
          isPositive = true;
        } else if (improvementValue < 0) {
          statusLabel = `${improvementValue}% change`;
          isPositive = false;
        } else {
          statusLabel = "Same as last week";
          isPositive = true;
        }
      }

      return {
        periodA: "This Week",
        valueA: studyTimeMetrics.formattedThisWeek,
        periodB: "Last Week",
        valueB: studyTimeMetrics.formattedLastWeek,
        improvementValue,
        statusLabel,
        isPositive,
        hasData: thisW > 0 || lastW > 0,
      };
    }

    // Monthly View
    const thisMonthRange = getCalendarMonthBoundaries(0);
    const lastMonthRange = getCalendarMonthBoundaries(-1);

    let thisMonthSeconds = 0;
    let lastMonthSeconds = 0;

    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const sDate = parseDateSafe(rawDate);
      if (!sDate) return;

      const dur = getSessionDurationSeconds(s);
      if (sDate >= thisMonthRange.start && sDate <= thisMonthRange.end) {
        thisMonthSeconds += dur;
      } else if (sDate >= lastMonthRange.start && sDate <= lastMonthRange.end) {
        lastMonthSeconds += dur;
      }
    });

    let improvementValue = 0;
    let statusLabel = "";
    let isPositive = true;

    if (lastMonthSeconds === 0) {
      if (thisMonthSeconds > 0) {
        statusLabel = "New this month";
        improvementValue = 100;
        isPositive = true;
      } else {
        statusLabel = "No study activity recorded";
        improvementValue = 0;
        isPositive = false;
      }
    } else {
      improvementValue = Math.round(
        ((thisMonthSeconds - lastMonthSeconds) / lastMonthSeconds) * 100
      );
      if (improvementValue > 0) {
        statusLabel = `+${improvementValue}% improvement`;
        isPositive = true;
      } else if (improvementValue < 0) {
        statusLabel = `${improvementValue}% change`;
        isPositive = false;
      } else {
        statusLabel = "Same as last month";
        isPositive = true;
      }
    }

    return {
      periodA: "This Month",
      valueA: formatSecondsToDuration(thisMonthSeconds),
      periodB: "Last Month",
      valueB: formatSecondsToDuration(lastMonthSeconds),
      improvementValue,
      statusLabel,
      isPositive,
      hasData: thisMonthSeconds > 0 || lastMonthSeconds > 0,
    };
  }, [trendView, studyTimeMetrics, safeSessions]);

  // ---------------------------------------------------------------------------
  // 6. Skill Performance (Vocabulary, Grammar, Phrases, Conversation)
  // ---------------------------------------------------------------------------
  const skillPerformanceList = useMemo(() => {
    const skills = [
      {
        id: "vocabulary",
        title: isTamil ? "சொற்களஞ்சியம்" : "Vocabulary",
        regex: /(vocab|word|term|noun|adjective|beginner|basics|hiragana|katakana|alphabet|letters|kanji)/i,
        icon: "📖",
      },
      {
        id: "grammar",
        title: isTamil ? "இலக்கணம்" : "Grammar",
        regex: /(grammar|verb|tense|conjugat|particle|syntax|rule|preposition|structure)/i,
        icon: "📐",
      },
      {
        id: "phrases",
        title: isTamil ? "சொற்றொடர்கள்" : "Phrases",
        regex: /(phrase|idiom|expression|greeting|common|daily|essential|sentence)/i,
        icon: "💬",
      },
      {
        id: "conversation",
        title: isTamil ? "உரையாடல்" : "Conversation",
        regex: /(conversation|dialogue|chat|speaking|travel|interview|situation|roleplay|audio)/i,
        icon: "🎙️",
      },
    ];

    // Build deck lookup
    const deckLookup = new Map();
    safeDecks.forEach((d) => {
      if (d?.id) deckLookup.set(d.id, d);
    });

    return skills.map((skill) => {
      let matchingReviewed = 0;
      let matchingCorrect = 0;

      safeSessions.forEach((s) => {
        const deckObj = s.deck || deckLookup.get(s.deckId);
        const deckText = `${deckObj?.title || ""} ${deckObj?.description || ""}`;

        if (skill.regex.test(deckText)) {
          const rev =
            s.cardsReviewed ||
            s.totalCardsReviewed ||
            (s.correctAnswers ? Number(s.correctAnswers) : 0);
          const cor = s.correctAnswers || s.score || 0;
          matchingReviewed += rev;
          matchingCorrect += cor;
        }
      });

      // Also check RetentionMetrics for flashcard content matching
      safeMetrics.forEach((m) => {
        const fc = m.flashcard;
        const fcText = `${fc?.question || ""} ${fc?.answer || ""} ${fc?.exampleSentence || ""}`;
        if (skill.regex.test(fcText)) {
          const reps = m.repetitionCount || 0;
          if (reps > 0) {
            matchingReviewed += 1;
            if (m.masteryLevel === "MASTERED" || (m.retentionScore || 0) >= 80) {
              matchingCorrect += 1;
            }
          }
        }
      });

      if (matchingReviewed > 0) {
        const pct = Math.min(
          100,
          Math.max(0, Math.round((matchingCorrect / matchingReviewed) * 100))
        );
        return {
          id: skill.id,
          title: skill.title,
          icon: skill.icon,
          percentage: pct,
          displayPct: `${pct}%`,
          hasData: true,
          detail: `${matchingCorrect} / ${matchingReviewed} correct cards`,
        };
      }

      return {
        id: skill.id,
        title: skill.title,
        icon: skill.icon,
        percentage: 0,
        displayPct: "Not enough data",
        hasData: false,
        detail: "No study activity recorded for this skill yet",
      };
    });
  }, [safeSessions, safeMetrics, safeDecks, isTamil]);

  // ---------------------------------------------------------------------------
  // 7. Streak Analytics (Current Streak & Longest Streak)
  // ---------------------------------------------------------------------------
  const { currentStreak, longestStreak } = useMemo(() => {
    if (safeSessions.length === 0) {
      const sStreak = stats?.streak || 0;
      return { currentStreak: sStreak, longestStreak: sStreak };
    }

    const dateSet = new Set();
    safeSessions.forEach((s) => {
      const rawDate = s.sessionDate || s.startTime || s.createdAt;
      const d = parseDateSafe(rawDate);
      if (d) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(d.getDate()).padStart(2, "0")}`;
        dateSet.add(key);
      }
    });

    if (dateSet.size === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(now.getDate()).padStart(2, "0")}`;

    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${String(
      yesterday.getMonth() + 1
    ).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

    // Calculate current streak
    let curr = 0;
    let checkDate = dateSet.has(todayKey)
      ? now
      : dateSet.has(yesterdayKey)
      ? yesterday
      : null;

    if (checkDate) {
      while (checkDate) {
        const k = `${checkDate.getFullYear()}-${String(
          checkDate.getMonth() + 1
        ).padStart(2, "0")}-${String(checkDate.getDate()).padStart(2, "0")}`;
        if (dateSet.has(k)) {
          curr += 1;
          checkDate = new Date(
            checkDate.getFullYear(),
            checkDate.getMonth(),
            checkDate.getDate() - 1
          );
        } else {
          break;
        }
      }
    }

    // Calculate longest streak in historical dates
    const sortedDates = Array.from(dateSet).sort();
    let maxStreak = 1;
    let tempRun = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currDate = new Date(sortedDates[i]);
      const diffMs = currDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempRun += 1;
        if (tempRun > maxStreak) maxStreak = tempRun;
      } else if (diffDays > 1) {
        tempRun = 1;
      }
    }

    return {
      currentStreak: Math.max(curr, stats?.streak || 0),
      longestStreak: Math.max(maxStreak, curr, stats?.streak || 0),
    };
  }, [safeSessions, stats]);

  // ---------------------------------------------------------------------------
  // 8. Weekly Goal
  // ---------------------------------------------------------------------------
  const weeklyGoalMetrics = useMemo(() => {
    const goalHours = weeklyGoalHours > 0 ? weeklyGoalHours : 0;
    const completedHours = studyTimeMetrics.thisWeekSeconds / 3600;

    if (goalHours === 0) {
      return {
        hasGoal: false,
        goalHours: 0,
        completedHours: 0,
        remainingHours: 0,
        progressPct: 0,
      };
    }

    const progressPct = Math.min(
      100,
      Math.max(0, Math.round((completedHours / goalHours) * 100))
    );
    const remainingHours = Math.max(0, goalHours - completedHours);

    return {
      hasGoal: true,
      goalHours,
      completedHours,
      remainingHours,
      progressPct,
      formattedCompleted: formatSecondsToDuration(studyTimeMetrics.thisWeekSeconds),
      formattedRemaining: formatHoursRemaining(remainingHours),
    };
  }, [weeklyGoalHours, studyTimeMetrics]);

  const handleSaveGoal = () => {
    const val = Math.max(1, Math.min(100, Number(tempGoalInput) || 10));
    setWeeklyGoalHours(val);
    localStorage.setItem(goalStorageKey, String(val));
    setIsEditingGoal(false);
  };

  // Check if learner has zero recorded study history
  const hasStudyHistory = useMemo(() => {
    return (
      studyTimeMetrics.totalSeconds > 0 ||
      cardsMetrics.totalReviewed > 0 ||
      safeSessions.length > 0 ||
      (stats?.completedSessions && stats.completedSessions > 0)
    );
  }, [studyTimeMetrics, cardsMetrics, safeSessions, stats]);

  return (
    <div
      className="dashboard-layout cinematic-glass-dashboard user-analytics-layout"
    >
      {/* Admin ambient background glow orbs */}
      <div className="admin-ambient-glow" aria-hidden="true">
        <div className="admin-glow-orb admin-glow-1" />
        <div className="admin-glow-orb admin-glow-2" />
        <div className="admin-glow-orb admin-glow-3" />
      </div>

      <div className="dashboard-cinematic-overlay" aria-hidden="true" />

      <main className="dashboard-main-content user-analytics-main" id="user-analytics-page">
        <section className="user-analytics-section" aria-label="Learner Analytics">
          {/* =================================================================
              PAGE HEADER
              Title: Analytics
              Subtitle: Your learning activity and performance at a glance
              Refresh button
          ================================================================= */}
          <div className="user-analytics-header">
            <div className="user-analytics-title-group">
              <span className="user-analytics-badge-tag">
                <span className="user-analytics-badge-dot" aria-hidden="true" />
                {isTamil ? "கற்றல் பகுப்பாய்வு" : "LEARNER ANALYTICS"}
              </span>
              <h1 className="user-analytics-page-title">
                {isTamil ? "பகுப்பாய்வு" : "Analytics"}
              </h1>
              <p className="user-analytics-page-subtitle">
                {isTamil
                  ? "உங்கள் கற்றல் செயல்பாடு மற்றும் செயல்திறன் ஒரு பார்வையில்"
                  : "Your learning activity and performance at a glance"}
              </p>
            </div>

            <div className="user-analytics-header-actions">
              <button
                type="button"
                className={`user-analytics-action-btn ${refreshing ? "spinning" : ""}`}
                onClick={() => loadAnalyticsData(true)}
                disabled={loading || refreshing}
                aria-label="Refresh Analytics Data"
                title="Refresh Analytics Data"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                <span>{isTamil ? "புதுப்பி" : "Refresh"}</span>
              </button>
            </div>
          </div>

          {/* =================================================================
              PAGE-LEVEL LOADING SKELETON (NO FLICKER / NO BLINKING)
          ================================================================= */}
          {loading ? (
            <div className="user-analytics-skeleton-wrapper" aria-busy="true" aria-label="Loading analytics">
              <div className="skeleton-kpi-row">
                <div className="user-analytics-skeleton-card" />
                <div className="user-analytics-skeleton-card" />
                <div className="user-analytics-skeleton-card" />
              </div>
              <div className="user-analytics-skeleton-card skeleton-activity-card" />
              <div className="skeleton-two-col-row">
                <div className="user-analytics-skeleton-card skeleton-subcard" />
                <div className="user-analytics-skeleton-card skeleton-subcard" />
              </div>
            </div>
          ) : error ? (
            /* =================================================================
               ERROR STATE WITH WORKING RETRY BUTTON
            ================================================================= */
            <div className="user-analytics-glass-panel user-analytics-error-card" role="alert">
              <div className="error-icon-glow" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <h2 className="user-analytics-error-title">
                {isTamil ? "பகுப்பாய்வை ஏற்ற முடியவில்லை" : "Unable to load analytics"}
              </h2>
              <p className="user-analytics-error-desc">
                {isTamil ? "தயவுசெய்து மீண்டும் முயற்சிக்கவும்." : "Please try again."}
              </p>
              <button
                type="button"
                className="user-analytics-retry-btn"
                onClick={() => loadAnalyticsData(false)}
              >
                {isTamil ? "மீண்டும் முயற்சிக்கவும்" : "Retry"}
              </button>
            </div>
          ) : !hasStudyHistory ? (
            /* =================================================================
               EMPTY STATE (WHEN LEARNER HAS NO STUDY HISTORY YET)
            ================================================================= */
            <div className="user-analytics-glass-panel user-analytics-empty-card" role="region" aria-label="No Activity">
              <div className="empty-spark-icon" aria-hidden="true">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              <h2 className="user-analytics-empty-title">
                {isTamil ? "படிப்பு செயல்பாடு எதுவும் இல்லை" : "No study activity yet"}
              </h2>
              <p className="user-analytics-empty-desc">
                {isTamil
                  ? "உங்கள் படிப்பு நேரம், அட்டைகள், துல்லியம், தொடர்ச்சி மற்றும் முன்னேற்றத்தை இங்கே காண கற்கத் தொடங்குங்கள்."
                  : "Start learning to see your study time, cards, accuracy, streak and progress here."}
              </p>
              <button
                type="button"
                className="user-analytics-primary-cta"
                onClick={() => navigate("/study")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                <span>{isTamil ? "கற்றலைத் தொடங்குங்கள்" : "Start Learning"}</span>
              </button>
            </div>
          ) : (
            /* =================================================================
               REAL DATA-DRIVEN USER ANALYTICS CONTENT
            ================================================================= */
            <div className="user-analytics-content-flow">
              {/* ===============================================================
                  1. TOP 3 KPI SUMMARY CARDS
                  Card 1: Study Time
                  Card 2: Cards Studied (with Mastered)
                  Card 3: Accuracy
              =============================================================== */}
              <div className="user-analytics-kpi-grid">
                {/* CARD 1: STUDY TIME */}
                <article
                  className="user-analytics-glass-panel user-analytics-kpi-card"
                  aria-label="Study Time Card"
                >
                  <div className="kpi-top-bar">
                    <div className="kpi-icon-wrap kpi-icon-purple" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </div>
                    <span className="kpi-meta-badge" title="Total recorded study time">
                      {isTamil ? "பதிவான நேரம்" : "Total Time"}
                    </span>
                  </div>

                  <div className="kpi-body">
                    <span className="kpi-title">{isTamil ? "படிப்பு நேரம்" : "Study Time"}</span>
                    <div className="kpi-main-value" title="Total study duration across all sessions">
                      {studyTimeMetrics.formattedTotal}
                    </div>
                  </div>

                  <div className="kpi-footer">
                    <div className="kpi-sub-metric">
                      <span className="kpi-sub-label">{isTamil ? "இந்த வாரம்:" : "This Week:"}</span>
                      <strong className="kpi-sub-val">{studyTimeMetrics.formattedThisWeek}</strong>
                    </div>

                    <span
                      className={`kpi-comparison-tag ${studyTimeMetrics.comparisonType}`}
                      title={studyTimeMetrics.comparisonText}
                    >
                      {studyTimeMetrics.comparisonType === "positive" && "↑ "}
                      {studyTimeMetrics.comparisonType === "negative" && "↓ "}
                      {studyTimeMetrics.comparisonText}
                    </span>
                  </div>
                </article>

                {/* CARD 2: CARDS STUDIED */}
                <article
                  className="user-analytics-glass-panel user-analytics-kpi-card"
                  aria-label="Cards Studied Card"
                >
                  <div className="kpi-top-bar">
                    <div className="kpi-icon-wrap kpi-icon-blue" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                    </div>
                    <span className="kpi-meta-badge" title="Total cards reviewed across all sessions">
                      {isTamil ? "அட்டைகள்" : "Flashcards"}
                    </span>
                  </div>

                  <div className="kpi-body">
                    <span className="kpi-title">{isTamil ? "கற்ற அட்டைகள்" : "Cards Studied"}</span>
                    <div className="kpi-main-value" title="Cards reviewed count">
                      {cardsMetrics.totalReviewed}
                    </div>
                  </div>

                  <div className="kpi-footer">
                    <div className="kpi-sub-metric">
                      <span className="kpi-sub-label">{isTamil ? "தேர்ச்சி பெற்றவை:" : "Cards Mastered:"}</span>
                      <strong className="kpi-sub-val text-emerald">
                        {cardsMetrics.masteredCount}
                      </strong>
                    </div>

                    <span
                      className="kpi-pill-badge"
                      title="Cards consistently answered correctly enough to reach mastered status"
                    >
                      {isTamil ? "தேர்ச்சி நிலை" : "Mastered"}
                    </span>
                  </div>
                </article>

                {/* CARD 3: ACCURACY */}
                <article
                  className="user-analytics-glass-panel user-analytics-kpi-card"
                  aria-label="Accuracy Card"
                >
                  <div className="kpi-top-bar">
                    <div className="kpi-icon-wrap kpi-icon-emerald" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <circle cx="12" cy="12" r="6" />
                        <circle cx="12" cy="12" r="2" />
                      </svg>
                    </div>
                    <span className="kpi-meta-badge" title="Your overall learning accuracy">
                      {isTamil ? "துல்லியம்" : "Performance"}
                    </span>
                  </div>

                  <div className="kpi-body">
                    <span className="kpi-title">{isTamil ? "துல்லியம்" : "Accuracy"}</span>
                    <div className="kpi-main-value" title="Overall percentage of correct answers">
                      {accuracyMetrics.formatted}
                    </div>
                  </div>

                  <div className="kpi-footer">
                    <div className="kpi-sub-metric">
                      <span className="kpi-sub-label">
                        {accuracyMetrics.totalReviewed > 0
                          ? `${accuracyMetrics.totalCorrect} / ${accuracyMetrics.totalReviewed} ${isTamil ? "சரியானவை" : "correct"}`
                          : isTamil ? "அனைத்து அமர்வுகள்" : "All completed sessions"}
                      </span>
                    </div>

                    <span className="kpi-pill-badge" title="Overall learning accuracy across quiz/study responses">
                      {accuracyMetrics.percentage >= 80 ? "✨ High" : "Overall"}
                    </span>
                  </div>
                </article>
              </div>

              {/* ===============================================================
                  2. STUDY ACTIVITY — LAST 7 DAYS (MON - SUN)
                  Clean, real-data-driven bar chart with interactive tooltips
              =============================================================== */}
              <div className="user-analytics-glass-panel user-activity-chart-panel" role="region" aria-label="Study Activity Last 7 Days">
                <div className="activity-chart-header">
                  <div className="activity-title-group">
                    <h2 className="activity-title">{isTamil ? "படிப்பு செயல்பாடு" : "Study Activity"}</h2>
                    <span className="activity-subtitle">{isTamil ? "கடந்த 7 நாட்கள் (திங்கள் - ஞாயிறு)" : "Last 7 Days (Mon - Sun)"}</span>
                  </div>

                  <div className="activity-legend">
                    <div className="legend-item">
                      <span className="legend-dot active-dot" aria-hidden="true" />
                      <span>{isTamil ? "படிப்பு நேரம்" : "Study Time"}</span>
                    </div>
                    <div className="legend-item">
                      <span className="legend-dot today-dot" aria-hidden="true" />
                      <span>{isTamil ? "இன்று" : "Today"}</span>
                    </div>
                  </div>
                </div>

                <div className="activity-bars-container">
                  {studyActivityDays.map((day) => {
                    const isHovered = activeTooltipDay === day.id;

                    return (
                      <div
                        key={day.id}
                        className={`activity-bar-col ${day.isToday ? "is-today" : ""}`}
                        onMouseEnter={() => setActiveTooltipDay(day.id)}
                        onMouseLeave={() => setActiveTooltipDay(null)}
                        onFocus={() => setActiveTooltipDay(day.id)}
                        onBlur={() => setActiveTooltipDay(null)}
                        tabIndex={0}
                        role="graphics-symbol"
                        aria-label={`${day.fullName}: ${day.formattedTime}, ${day.cardsStudied} cards`}
                      >
                        {/* Interactive Floating Tooltip */}
                        {isHovered && (
                          <div className="activity-bar-tooltip" role="tooltip">
                            <div className="tooltip-heading">
                              <span>{day.fullName}</span>
                              <span className="tooltip-date">{day.dateFormatted}</span>
                            </div>
                            <div className="tooltip-row">
                              <span className="tooltip-metric-label">{isTamil ? "நேரம்:" : "Time:"}</span>
                              <strong className="tooltip-metric-val">{day.formattedTime}</strong>
                            </div>
                            <div className="tooltip-row">
                              <span className="tooltip-metric-label">{isTamil ? "அட்டைகள்:" : "Cards:"}</span>
                              <strong className="tooltip-metric-val">{day.cardsStudied} cards</strong>
                            </div>
                          </div>
                        )}

                        {/* Bar Track & Fill */}
                        <div className="activity-bar-track">
                          <div
                            className={`activity-bar-fill ${day.studySeconds > 0 ? "has-data" : "zero-data"}`}
                            style={{ height: `${day.heightPct}%` }}
                          />
                        </div>

                        {/* Day Label */}
                        <div className="activity-day-label-group">
                          <span className={`activity-day-name ${day.isToday ? "today-name" : ""}`}>
                            {day.label}
                          </span>
                          <span className="activity-day-date">{day.dateFormatted}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ===============================================================
                  3. TWO-COLUMN GRID:
                     Left Column: Skill Performance
                     Right Column: Learning Trend & Supporting Cards (Weekly Goal + Streak)
              =============================================================== */}
              <div className="user-analytics-two-col-grid">
                {/* LEFT: SKILL PERFORMANCE */}
                <div className="user-analytics-glass-panel skill-performance-card" role="region" aria-label="Skill Performance">
                  <div className="skill-header">
                    <div className="skill-title-group">
                      <h2 className="skill-title">{isTamil ? "திறன் செயல்திறன்" : "Skill Performance"}</h2>
                      <p className="skill-subtitle">
                        {isTamil
                          ? "கற்றல் வகைகளின்படி உங்கள் துல்லியம் மற்றும் செயல்திறன்"
                          : "Performance across learning categories based on your completed sessions"}
                      </p>
                    </div>
                  </div>

                  <div className="skill-bars-list">
                    {skillPerformanceList.map((skill) => (
                      <div key={skill.id} className="skill-item">
                        <div className="skill-item-header">
                          <div className="skill-identity">
                            <span className="skill-icon" aria-hidden="true">{skill.icon}</span>
                            <span className="skill-name">{skill.title}</span>
                          </div>

                          <span
                            className={`skill-pct-badge ${skill.hasData ? "has-data" : "no-data"}`}
                            title={skill.detail}
                          >
                            {skill.displayPct}
                          </span>
                        </div>

                        {/* Horizontal Progress Bar */}
                        <div className="skill-progress-track">
                          <div
                            className={`skill-progress-fill ${skill.id}`}
                            style={{ width: `${skill.percentage}%` }}
                          />
                        </div>

                        <span className="skill-item-footnote">{skill.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT: TREND & SUPPORTING METRICS */}
                <div className="user-analytics-right-col">
                  {/* LEARNING TREND (WEEKLY / MONTHLY TOGGLE) */}
                  <div className="user-analytics-glass-panel learning-trend-card" role="region" aria-label="Learning Trend">
                    <div className="trend-card-top">
                      <div className="trend-title-group">
                        <h2 className="trend-title">{isTamil ? "கற்றல் போக்கு" : "Learning Trend"}</h2>
                        <span className="trend-subtitle">
                          {trendView === "weekly"
                            ? isTamil ? "வாரம் வாரியாக ஒப்பீடு" : "Week-over-week comparison"
                            : isTamil ? "மாதம் வாரியாக ஒப்பீடு" : "Month-over-month comparison"}
                        </span>
                      </div>

                      {/* Trend Toggle */}
                      <div className="trend-toggle-group" role="tablist" aria-label="Trend Timeframe">
                        <button
                          type="button"
                          className={`trend-toggle-btn ${trendView === "weekly" ? "active" : ""}`}
                          onClick={() => setTrendView("weekly")}
                          role="tab"
                          aria-selected={trendView === "weekly"}
                        >
                          {isTamil ? "வாராந்திர" : "Weekly"}
                        </button>
                        <button
                          type="button"
                          className={`trend-toggle-btn ${trendView === "monthly" ? "active" : ""}`}
                          onClick={() => setTrendView("monthly")}
                          role="tab"
                          aria-selected={trendView === "monthly"}
                        >
                          {isTamil ? "மாதாந்திர" : "Monthly"}
                        </button>
                      </div>
                    </div>

                    {!trendData.hasData ? (
                      <div className="trend-empty-box">
                        <p className="trend-empty-main">
                          {isTamil ? "போதுமான படிப்பு வரலாறு இன்னும் இல்லை." : "Not enough study history yet."}
                        </p>
                        <p className="trend-empty-sub">
                          {isTamil ? "உங்கள் போக்கை உருவாக்க தொடர்ந்து படியுங்கள்." : "Keep learning to build your trend."}
                        </p>
                      </div>
                    ) : (
                      <div className="trend-metrics-row">
                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{trendData.periodA}</span>
                          <div className="trend-stat-value">{trendData.valueA}</div>
                        </div>

                        <div className="trend-divider" aria-hidden="true" />

                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{trendData.periodB}</span>
                          <div className="trend-stat-value">{trendData.valueB}</div>
                        </div>

                        <div className="trend-divider" aria-hidden="true" />

                        <div className="trend-stat-box">
                          <span className="trend-stat-label">{isTamil ? "மேம்பாடு" : "Improvement"}</span>
                          <div
                            className={`trend-stat-badge ${trendData.isPositive ? "is-pos" : "is-neg"}`}
                          >
                            {trendData.statusLabel}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM SUB-GRID: WEEKLY GOAL & STREAK */}
                  <div className="user-analytics-subgrid">
                    {/* WEEKLY GOAL CARD */}
                    <article className="user-analytics-glass-panel weekly-goal-card" aria-label="Weekly Goal Card">
                      <div className="goal-top-bar">
                        <div className="goal-identity">
                          <span className="goal-icon" aria-hidden="true">🎯</span>
                          <h3 className="goal-card-title">{isTamil ? "வாராந்திர இலக்கு" : "Weekly Goal"}</h3>
                        </div>

                        <button
                          type="button"
                          className="goal-edit-btn"
                          onClick={() => {
                            setTempGoalInput(weeklyGoalHours);
                            setIsEditingGoal(true);
                          }}
                          aria-label="Edit weekly goal"
                        >
                          {isTamil ? "மாற்று" : "Edit Goal"}
                        </button>
                      </div>

                      {/* Inline Goal Editor Modal */}
                      {isEditingGoal ? (
                        <div className="goal-inline-editor">
                          <label htmlFor="weeklyGoalInput" className="editor-label">
                            {isTamil ? "வாராந்திர படிப்பு இலக்கு (மணிநேரங்கள்):" : "Weekly Study Goal (Hours):"}
                          </label>
                          <div className="editor-input-row">
                            <input
                              id="weeklyGoalInput"
                              type="number"
                              min="1"
                              max="60"
                              className="editor-number-input"
                              value={tempGoalInput}
                              onChange={(e) => setTempGoalInput(e.target.value)}
                            />
                            <button
                              type="button"
                              className="editor-save-btn"
                              onClick={handleSaveGoal}
                            >
                              {isTamil ? "சேமி" : "Save"}
                            </button>
                            <button
                              type="button"
                              className="editor-cancel-btn"
                              onClick={() => setIsEditingGoal(false)}
                            >
                              {isTamil ? "ரத்து" : "Cancel"}
                            </button>
                          </div>
                        </div>
                      ) : !weeklyGoalMetrics.hasGoal ? (
                        <div className="goal-not-set-box">
                          <p className="goal-not-set-text">{isTamil ? "வாராந்திர இலக்கு அமைக்கப்படவில்லை" : "Weekly goal not set"}</p>
                          <button
                            type="button"
                            className="goal-set-cta"
                            onClick={() => {
                              setTempGoalInput(10);
                              setIsEditingGoal(true);
                            }}
                          >
                            {isTamil ? "இலக்கு அமைக்கவும்" : "Set Weekly Goal"}
                          </button>
                        </div>
                      ) : (
                        <div className="goal-content-body">
                          <div className="goal-numbers-row">
                            <div className="goal-pct-display">{weeklyGoalMetrics.progressPct}%</div>
                            <div className="goal-detail-text">
                              <div className="goal-completed-text">
                                {weeklyGoalMetrics.formattedCompleted} / {weeklyGoalMetrics.goalHours} {isTamil ? "மணிநேரம் முடிந்தது" : "hours completed"}
                              </div>
                              <div className="goal-remaining-text">
                                {weeklyGoalMetrics.formattedRemaining}
                              </div>
                            </div>
                          </div>

                          {/* Clamped Goal Progress Bar */}
                          <div className="goal-progress-track">
                            <div
                              className="goal-progress-fill"
                              style={{ width: `${weeklyGoalMetrics.progressPct}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </article>

                    {/* STREAK CARD */}
                    <article className="user-analytics-glass-panel streak-card" aria-label="Study Streak Card">
                      <div className="streak-top-bar">
                        <div className="streak-identity">
                          <span className="streak-flame-icon" aria-hidden="true">🔥</span>
                          <h3 className="streak-card-title">{isTamil ? "தொடர்ச்சி" : "Streak"}</h3>
                        </div>
                        <span className="streak-badge-pill" title="Consecutive days with study activity">
                          {isTamil ? "செயலில்" : "Active"}
                        </span>
                      </div>

                      <div className="streak-content-body">
                        <div className="streak-stat-box">
                          <span className="streak-label">{isTamil ? "தற்போதைய தொடர்ச்சி:" : "Current Streak"}</span>
                          <div className="streak-number-row">
                            <span className="streak-number">{currentStreak}</span>
                            <span className="streak-unit">{currentStreak === 1 ? (isTamil ? "நாள்" : "day") : (isTamil ? "நாட்கள்" : "days")}</span>
                          </div>
                        </div>

                        <div className="streak-sub-divider" aria-hidden="true" />

                        <div className="streak-stat-box">
                          <span className="streak-label">{isTamil ? "நீண்ட தொடர்ச்சி:" : "Longest Streak"}</span>
                          <div className="streak-number-row">
                            <span className="streak-number longest">{longestStreak}</span>
                            <span className="streak-unit">{longestStreak === 1 ? (isTamil ? "நாள்" : "day") : (isTamil ? "நாட்கள்" : "days")}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
