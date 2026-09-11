package com.example.demo.config;

import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Seed initial data only if users table is empty to prevent duplicates on restart
        if (systemUserRepository.count() == 0) {
            SystemUser admin = new SystemUser();
            admin.setUsername("admin");
            admin.setFullName("System Admin");
            admin.setEmail("admin@langloop.com");
            admin.setPassword(passwordEncoder.encode("Admin@1234"));
            admin.setRole("ADMIN");
            admin.setNativeLanguage("English");
            systemUserRepository.save(admin);

            SystemUser linguist = new SystemUser();
            linguist.setUsername("linguist");
            linguist.setFullName("Linguist User");
            linguist.setEmail("linguist@langloop.com");
            linguist.setPassword(passwordEncoder.encode("Linguist@1234"));
            linguist.setRole("LINGUIST");
            linguist.setNativeLanguage("English");
            systemUserRepository.save(linguist);

            SystemUser learner = new SystemUser();
            learner.setUsername("learner");
            learner.setFullName("Learner User");
            learner.setEmail("learner@langloop.com");
            learner.setPassword(passwordEncoder.encode("Learner@1234"));
            learner.setRole("LEARNER");
            learner.setNativeLanguage("English");
            systemUserRepository.save(learner);
        }

        if (languageTrackRepository.count() == 0) {
            LanguageTrack enBeginner = new LanguageTrack();
            enBeginner.setLanguageName("English");
            enBeginner.setIsoCode("en");
            enBeginner.setProficiencyLevel("BEGINNER");
            enBeginner.setDescription("Learn basic English vocabulary, phrases, and everyday communication.");
            languageTrackRepository.save(enBeginner);

            LanguageTrack enIntermediate = new LanguageTrack();
            enIntermediate.setLanguageName("English");
            enIntermediate.setIsoCode("en");
            enIntermediate.setProficiencyLevel("INTERMEDIATE");
            enIntermediate.setDescription("Improve your English vocabulary, grammar, and conversation skills.");
            languageTrackRepository.save(enIntermediate);

            LanguageTrack enAdvanced = new LanguageTrack();
            enAdvanced.setLanguageName("English");
            enAdvanced.setIsoCode("en");
            enAdvanced.setProficiencyLevel("ADVANCED");
            enAdvanced.setDescription("Develop advanced English vocabulary and fluency.");
            languageTrackRepository.save(enAdvanced);

            LanguageTrack taBeginner = new LanguageTrack();
            taBeginner.setLanguageName("Tamil");
            taBeginner.setIsoCode("ta");
            taBeginner.setProficiencyLevel("BEGINNER");
            taBeginner.setDescription("Learn basic Tamil vocabulary, alphabets, and everyday phrases.");
            languageTrackRepository.save(taBeginner);
        }
    }

}