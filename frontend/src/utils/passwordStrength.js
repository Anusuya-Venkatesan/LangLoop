/**
 * Checks whether the password is equal to or contains username/email
 * or obvious username/email fragments (length >= 3).
 *
 * @param {string} password
 * @param {string} username
 * @param {string} email
 * @returns {boolean}
 */
export function isDerivedFromCredentials(password, username, email) {
  if (!password || typeof password !== "string") {
    return false;
  }

  const p = password.toLowerCase();
  const candidates = new Set();

  if (username && typeof username === "string") {
    const u = username.trim().toLowerCase();
    if (u.length >= 3) {
      candidates.add(u);
    }
    // Split by non-alphanumeric (e.g. "anu_123" -> "anu", "123")
    const uParts = u.split(/[^a-zA-Z0-9]+/);
    for (const part of uParts) {
      if (part.length >= 3) {
        candidates.add(part);
      }
    }
    // Obvious alphabetic chunks of length >= 3 (e.g. "anu123" -> "anu")
    const alphaChunks = u.match(/[a-zA-Z]{3,}/g);
    if (alphaChunks) {
      for (const chunk of alphaChunks) {
        candidates.add(chunk);
      }
    }
  }

  if (email && typeof email === "string") {
    const e = email.trim().toLowerCase();
    if (e.length >= 3) {
      candidates.add(e);
    }
    const localPart = e.includes("@") ? e.split("@")[0] : e;
    if (localPart.length >= 3) {
      candidates.add(localPart);
    }
    const eParts = localPart.split(/[^a-zA-Z0-9]+/);
    for (const part of eParts) {
      if (part.length >= 3) {
        candidates.add(part);
      }
    }
    const alphaChunks = localPart.match(/[a-zA-Z]{3,}/g);
    if (alphaChunks) {
      for (const chunk of alphaChunks) {
        candidates.add(chunk);
      }
    }
  }

  for (const candidate of candidates) {
    if (candidate && p.includes(candidate)) {
      return true;
    }
  }

  return false;
}

/**
 * Evaluates live password strength against all requirements.
 *
 * @param {string} password
 * @param {string} username
 * @param {string} email
 * @returns {object}
 */
export function evaluatePasswordStrength(password = "", username = "", email = "") {
  const pwd = password || "";
  const hasMinLength = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(pwd);

  const isDerived = isDerivedFromCredentials(pwd, username, email);
  // Requirement: "Not based on username/email"
  const notDerived = pwd.length > 0 ? !isDerived : false;

  const requirements = {
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
    notDerived,
  };

  const coreCount = [
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
  ].filter(Boolean).length;

  const isStrong = coreCount === 5 && notDerived && hasMinLength;

  let strengthState = "Weak";
  let score = 0; // 0 = empty, 1 = Weak, 2 = Medium, 3 = Strong

  if (pwd.length === 0) {
    strengthState = "Weak";
    score = 0;
  } else if (isDerived) {
    strengthState = "Weak";
    score = 1;
  } else if (isStrong) {
    strengthState = "Strong";
    score = 3;
  } else if (coreCount >= 3 && pwd.length >= 6) {
    strengthState = "Medium";
    score = 2;
  } else {
    strengthState = "Weak";
    score = 1;
  }

  let feedbackMessage = "";
  if (pwd.length > 0) {
    if (isDerived) {
      feedbackMessage = "Password should not contain your username or email.";
    } else if (isStrong) {
      feedbackMessage = "Strong password";
    } else {
      feedbackMessage =
        "Use at least 8 characters with uppercase, lowercase, number and special character.";
    }
  } else {
    feedbackMessage =
      "Use at least 8 characters with uppercase, lowercase, number and special character.";
  }

  return {
    requirements,
    coreCount,
    isStrong,
    strengthState,
    score,
    feedbackMessage,
    isDerived,
  };
}
