/**
 * Evaluates live password strength against the 5 requirements:
 * - Minimum 8 characters
 * - Uppercase letter
 * - Lowercase letter
 * - Number
 * - Special character
 *
 * @param {string} password
 * @returns {object}
 */
export function evaluatePasswordStrength(password = "") {
  const pwd = password || "";
  const hasMinLength = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(pwd);

  const requirements = {
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
  };

  const coreCount = [
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
  ].filter(Boolean).length;

  const isStrong = coreCount === 5;

  let strengthState = "Weak";
  let score = 0; // 0 = empty, 1 = Weak, 2 = Medium, 3 = Strong

  if (pwd.length === 0) {
    strengthState = "Weak";
    score = 0;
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
    if (isStrong) {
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
  };
}
