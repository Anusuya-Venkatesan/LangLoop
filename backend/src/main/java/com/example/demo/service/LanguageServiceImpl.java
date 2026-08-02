// package com.example.demo.service;

// import com.example.demo.entity.LanguageTrack;
// import org.springframework.security.access.prepost.PreAuthorize;
// import org.springframework.stereotype.Service;

// import java.util.ArrayList;
// import java.util.List;

// @Service
// public class LanguageServiceImpl implements LanguageService {

//     @Override
//     @PreAuthorize("hasAuthority('LINGUIST')")
//     public List<LanguageTrack> getAllLanguages() {
//         return new ArrayList<>();
//     }

//     @Override
//     @PreAuthorize("hasRole('LINGUIST')")
//     public LanguageTrack addLanguage(LanguageTrack languageTrack) {
//         return languageTrack;
//     }
// }

package com.example.demo.service;

import com.example.demo.entity.LanguageTrack;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class LanguageServiceImpl implements LanguageService {

    @Override
    public List<LanguageTrack> getAllLanguages() {
        return new ArrayList<>();
    }

    @Override
    public LanguageTrack addLanguage(LanguageTrack languageTrack) {
        return languageTrack;
    }
}