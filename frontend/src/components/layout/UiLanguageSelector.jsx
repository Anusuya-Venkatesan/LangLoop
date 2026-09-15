import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../utils/translations";

export default function UiLanguageSelector({ className = "" }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const {
    languageCode,
    nativeName,
    setUiLanguage,
    supportedLanguages,
    t,
  } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  return (
    <div className={`topbar-lang-dropdown-wrapper ${className}`} ref={menuRef}>
      <button
        type="button"
        className={`topbar-lang-toggle navbar-lang-toggle ${open ? "open" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`UI Language: ${nativeName}`}
        title={`UI Language: ${nativeName}`}
      >
        <span className="lang-globe-icon">🌐</span>
        <span className="lang-toggle-text">{nativeName}</span>
        <span className="lang-toggle-arrow">▾</span>
      </button>

      {open && (
        <div className="topbar-lang-dropdown-menu" role="menu" aria-label="Select UI Language">
          <div className="lang-dropdown-header">
            <span>{t?.navUiLang || "UI Language"}</span>
          </div>
          {supportedLanguages.map((lang) => {
            const isSelected = languageCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                className={`lang-dropdown-option ${isSelected ? "selected" : ""}`}
                role="menuitem"
                onClick={() => {
                  setUiLanguage(lang.code);
                  setOpen(false);
                }}
              >
                <span className="lang-option-flag">{lang.flag}</span>
                <div className="lang-option-text">
                  <strong className="lang-option-native">{lang.nativeName}</strong>
                  <span className="lang-option-name">{lang.name}</span>
                </div>
                {isSelected && <span className="lang-option-check">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
