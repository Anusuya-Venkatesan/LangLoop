// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import org.springframework.security.access.prepost.PreAuthorize;

// import java.util.List;

// public interface LanguageService {

//     @PreAuthorize("hasAuthority('LINGUIST')")
//     List<LanguageTrack> getAllLanguages();

//     @PreAuthorize("hasAuthority('LINGUIST')")
//     LanguageTrack addLanguage(LanguageTrack languageTrack);
// }
package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import java.util.List;

public interface LanguageService {

    List<LanguageTrack> getAllLanguages();

    LanguageTrack addLanguage(LanguageTrack languageTrack);
}