// package com.example.demo.config;

// import com.example.demo.entity.Flashcard;
// import com.example.demo.entity.LanguageTrack;
// import com.example.demo.entity.StudyDeck;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.repository.FlashcardRepository;
// import com.example.demo.repository.LanguageTrackRepository;
// import com.example.demo.repository.StudyDeckRepository;
// import com.example.demo.repository.SystemUserRepository;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.boot.CommandLineRunner;
// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.stereotype.Component;

// import com.example.demo.entity.LearnerLanguage;
// import com.example.demo.repository.LearnerLanguageRepository;

// import java.util.List;

// @Component
// public class DataSeeder implements CommandLineRunner {

//     @Autowired
//     private SystemUserRepository systemUserRepository;

//     @Autowired
//     private LanguageTrackRepository languageTrackRepository;

//     @Autowired
//     private LearnerLanguageRepository learnerLanguageRepository;

//     @Autowired
//     private StudyDeckRepository studyDeckRepository;

//     @Autowired
//     private FlashcardRepository flashcardRepository;

//     @Autowired
//     private PasswordEncoder passwordEncoder;

//     @Override
//     public void run(String... args) {
//         // 1. Ensure any seed users with plaintext passwords are properly BCrypt encoded
//         List<SystemUser> allUsers = systemUserRepository.findAll();
//         for (SystemUser u : allUsers) {
//             String pwd = u.getPassword();
//             if (pwd != null && !pwd.startsWith("$2a$") && !pwd.startsWith("$2b$") && !pwd.startsWith("$2y$")) {
//                 u.setPassword(passwordEncoder.encode(pwd));
//                 systemUserRepository.save(u);
//             }
//         }

//         // Seed initial users if they do not exist
//         if (!systemUserRepository.existsByUsername("admin") && !systemUserRepository.existsByEmail("admin@langloop.com")) {
//             SystemUser admin = new SystemUser();
//             admin.setUsername("admin");
//             admin.setFullName("System Admin");
//             admin.setEmail("admin@langloop.com");
//             admin.setPassword(passwordEncoder.encode("Admin@1234"));
//             admin.setRole("ADMIN");
//             admin.setNativeLanguage("Tamil");
//             systemUserRepository.save(admin);
//         }

//         if (!systemUserRepository.existsByUsername("linguist") && !systemUserRepository.existsByEmail("linguist@langloop.com")) {
//             SystemUser linguist = new SystemUser();
//             linguist.setUsername("linguist");
//             linguist.setFullName("Linguist User");
//             linguist.setEmail("linguist@langloop.com");
//             linguist.setPassword(passwordEncoder.encode("Linguist@1234"));
//             linguist.setRole("LINGUIST");
//             linguist.setNativeLanguage("Tamil");
//             systemUserRepository.save(linguist);
//         }

//         if (!systemUserRepository.existsByUsername("learner") && !systemUserRepository.existsByEmail("learner@langloop.com")) {
//             SystemUser learner = new SystemUser();
//             learner.setUsername("learner");
//             learner.setFullName("Learner User");
//             learner.setEmail("learner@langloop.com");
//             learner.setPassword(passwordEncoder.encode("Learner@1234"));
//             learner.setRole("LEARNER");
//             learner.setNativeLanguage("Tamil");
//             learner.setLearningLanguage("English");
//             systemUserRepository.save(learner);
//         }

//         // Ensure existing learner users have nativeLanguage = Tamil & learningLanguage = English
//         systemUserRepository.findByUsername("learner1").ifPresent(l -> {
//             if (l.getNativeLanguage() == null || l.getNativeLanguage().trim().isEmpty()) {
//                 l.setNativeLanguage("Tamil");
//             }
//             if (l.getLearningLanguage() == null || l.getLearningLanguage().trim().isEmpty()) {
//                 l.setLearningLanguage("English");
//             }
//             systemUserRepository.save(l);
//         });

//         systemUserRepository.findByUsername("learner").ifPresent(l -> {
//             if (l.getNativeLanguage() == null || l.getNativeLanguage().trim().isEmpty()) {
//                 l.setNativeLanguage("Tamil");
//             }
//             if (l.getLearningLanguage() == null || l.getLearningLanguage().trim().isEmpty()) {
//                 l.setLearningLanguage("English");
//             }
//             systemUserRepository.save(l);
//         });

//         // 2. Seed language tracks if table is empty
//         if (languageTrackRepository.count() == 0) {
//             LanguageTrack enBeginner = new LanguageTrack();
//             enBeginner.setLanguageName("English");
//             enBeginner.setIsoCode("en");
//             enBeginner.setProficiencyLevel("BEGINNER");
//             enBeginner.setDescription("Learn basic English vocabulary, phrases, and everyday communication.");
//             languageTrackRepository.save(enBeginner);

//             LanguageTrack enIntermediate = new LanguageTrack();
//             enIntermediate.setLanguageName("English");
//             enIntermediate.setIsoCode("en");
//             enIntermediate.setProficiencyLevel("INTERMEDIATE");
//             enIntermediate.setDescription("Improve your English vocabulary, grammar, and conversation skills.");
//             languageTrackRepository.save(enIntermediate);

//             LanguageTrack enAdvanced = new LanguageTrack();
//             enAdvanced.setLanguageName("English");
//             enAdvanced.setIsoCode("en");
//             enAdvanced.setProficiencyLevel("ADVANCED");
//             enAdvanced.setDescription("Develop advanced English vocabulary and fluency.");
//             languageTrackRepository.save(enAdvanced);

//             LanguageTrack taBeginner = new LanguageTrack();
//             taBeginner.setLanguageName("Tamil");
//             taBeginner.setIsoCode("ta");
//             taBeginner.setProficiencyLevel("BEGINNER");
//             taBeginner.setDescription("Learn basic Tamil vocabulary, alphabets, and everyday phrases.");
//             languageTrackRepository.save(taBeginner);
//         }

//         // Seed Hindi track if missing
//         if (languageTrackRepository.findByLanguageName("Hindi").isEmpty()) {
//             LanguageTrack hiBeginner = new LanguageTrack();
//             hiBeginner.setLanguageName("Hindi");
//             hiBeginner.setIsoCode("hi");
//             hiBeginner.setProficiencyLevel("BEGINNER");
//             hiBeginner.setDescription("Learn basic Hindi vocabulary, devanagari script, and everyday conversation.");
//             languageTrackRepository.save(hiBeginner);
//         }

//         // Seed Malayalam track if missing
//         if (languageTrackRepository.findByLanguageName("Malayalam").isEmpty()) {
//             LanguageTrack mlBeginner = new LanguageTrack();
//             mlBeginner.setLanguageName("Malayalam");
//             mlBeginner.setIsoCode("ml");
//             mlBeginner.setProficiencyLevel("BEGINNER");
//             mlBeginner.setDescription("Learn essential Malayalam phrases, vocabulary, and daily communication.");
//             languageTrackRepository.save(mlBeginner);
//         }

//         // Ensure learners have multiple learning languages enrolled in LearnerLanguage (English, Hindi, Malayalam)
//         // while preserving native language (Tamil) strictly separate.
//         LanguageTrack enTrack = languageTrackRepository.findByIsoCode("en").stream()
//                 .filter(t -> "BEGINNER".equalsIgnoreCase(t.getProficiencyLevel()))
//                 .findFirst()
//                 .orElse(null);

//         LanguageTrack hiTrack = languageTrackRepository.findByLanguageName("Hindi").stream()
//                 .findFirst()
//                 .orElse(null);

//         LanguageTrack mlTrack = languageTrackRepository.findByLanguageName("Malayalam").stream()
//                 .findFirst()
//                 .orElse(null);

//         LanguageTrack taTrack = languageTrackRepository.findByLanguageName("Tamil").stream()
//                 .findFirst()
//                 .orElse(null);

//         // Seed enrollments for learner1 and learner
//         for (String learnerUsername : List.of("learner1", "learner")) {
//             systemUserRepository.findByUsername(learnerUsername).ifPresent(u -> {
//                 u.setNativeLanguage("Tamil");
//                 u.setLearningLanguage("English");
//                 systemUserRepository.save(u);

//                 for (LanguageTrack trk : List.of(enTrack, hiTrack, mlTrack)) {
//                     if (trk != null && !learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, trk)) {
//                         LearnerLanguage ll = new LearnerLanguage(u, trk);
//                         learnerLanguageRepository.save(ll);
//                     }
//                 }
//             });
//         }

//         // 3. Seed / Update sample English Beginner cards for Admin Test Deck
//         String[][] sampleCards = {
//             {"How are you?", "நஙகள எபபட இரககறரகள?"},
//             {"What is your name?", "உஙகள பயர எனன?"},
//             {"My name is Anu.", "என பயர அன."},
//             {"Where are you from?", "நஙகள எஙகரநத வரகறரகள?"},
//             {"I am fine.", "நன நனறக இரககறன."},
//             {"Thank you.", "நனற."},
//             {"Please help me.", "தயவசயத எனகக உதவஙகள."},
//             {"Good morning.", "கல வணககம."},
//             {"Good night.", "இனய இரவ வணககம."},
//             {"See you tomorrow.", "நள சநதபபம."}
//         };

//         List<StudyDeck> adminDecks = studyDeckRepository.findByTitleContaining("Admin Test Deck");
//         StudyDeck adminDeck = null;
//         if (!adminDecks.isEmpty()) {
//             adminDeck = adminDecks.get(0);
//         } else {
//             SystemUser adminUser = systemUserRepository.findByUsername("admin1")
//                     .orElseGet(() -> systemUserRepository.findByUsername("admin").orElse(null));
//             if (adminUser != null) {
//                 adminDeck = new StudyDeck();
//                 adminDeck.setTitle("Admin Test Deck");
//                 adminDeck.setDescription("A test study deck created by the administrator to verify deck management functionality.");
//                 adminDeck.setUser(adminUser);
//                 adminDeck.setVisibility("PUBLIC");
//                 adminDeck = studyDeckRepository.save(adminDeck);
//             }
//         }

//         if (adminDeck != null) {
//             if (adminDeck.getLanguage() == null && enTrack != null) {
//                 adminDeck.setLanguage(enTrack);
//                 adminDeck = studyDeckRepository.save(adminDeck);
//             }

//             List<Flashcard> existingAdminCards = flashcardRepository.findByDeck(adminDeck);

//             // If card 1 has legacy English-only content, update it in place to preserve foreign keys
//             if (!existingAdminCards.isEmpty()) {
//                 Flashcard firstCard = existingAdminCards.get(0);
//                 if (!sampleCards[0][0].equalsIgnoreCase(firstCard.getQuestion()) ||
//                     !sampleCards[0][1].equals(firstCard.getAnswer())) {
//                     firstCard.setQuestion(sampleCards[0][0]);
//                     firstCard.setAnswer(sampleCards[0][1]);
//                     firstCard.setOrderIndex(1);
//                     flashcardRepository.save(firstCard);
//                 }
//             }

//             // Refresh existing list
//             existingAdminCards = flashcardRepository.findByDeck(adminDeck);

//             for (int i = 0; i < sampleCards.length; i++) {
//                 final String q = sampleCards[i][0];
//                 final String a = sampleCards[i][1];
//                 final int order = i + 1;

//                 java.util.Optional<Flashcard> matchingCard = existingAdminCards.stream()
//                         .filter(c -> c.getQuestion().equalsIgnoreCase(q))
//                         .findFirst();

//                 if (matchingCard.isPresent()) {
//                     Flashcard card = matchingCard.get();
//                     if (!a.equals(card.getAnswer())) {
//                         card.setAnswer(a);
//                         flashcardRepository.save(card);
//                     }
//                 } else {
//                     Flashcard card = new Flashcard();
//                     card.setDeck(adminDeck);
//                     card.setQuestion(q);
//                     card.setAnswer(a);
//                     card.setOrderIndex(order);
//                     flashcardRepository.save(card);
//                 }
//             }
//         }

//         // 4. Update Linguist Test Deck cards to English -> Tamil as well
//         List<StudyDeck> linguistDecks = studyDeckRepository.findByTitleContaining("Linguist Test Deck");
//         if (!linguistDecks.isEmpty()) {
//             StudyDeck linguistDeck = linguistDecks.get(0);
//             if (linguistDeck.getLanguage() == null && enTrack != null) {
//                 linguistDeck.setLanguage(enTrack);
//                 studyDeckRepository.save(linguistDeck);
//             }

//             List<Flashcard> lCards = flashcardRepository.findByDeck(linguistDeck);
//             for (Flashcard lc : lCards) {
//                 if (lc.getQuestion() != null && lc.getQuestion().toLowerCase().contains("how are you doing")) {
//                     lc.setQuestion("How are you?");
//                     lc.setAnswer("நஙகள எபபட இரககறரகள?");
//                     flashcardRepository.save(lc);
//                 } else if (lc.getQuestion() != null && lc.getQuestion().equalsIgnoreCase("what is your name?")) {
//                     lc.setAnswer("உஙகள பயர எனன?");
//                     flashcardRepository.save(lc);
//                 }
//             }
//         }

//         // 5. Seed Hindi Basics Deck if missing
//         if (hiTrack != null && studyDeckRepository.findByTitleContaining("Hindi Basics").isEmpty()) {
//             SystemUser adminUser = systemUserRepository.findByUsername("admin")
//                     .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
//             if (adminUser != null) {
//                 StudyDeck hiDeck = new StudyDeck();
//                 hiDeck.setTitle("Hindi Basics");
//                 hiDeck.setDescription("Core Hindi vocabulary and phrases for beginners.");
//                 hiDeck.setUser(adminUser);
//                 hiDeck.setLanguage(hiTrack);
//                 hiDeck.setVisibility("PUBLIC");
//                 hiDeck = studyDeckRepository.save(hiDeck);

//                 String[][] hiCards = {
//                     {"नमस्ते (Namaste)", "Hello / Greetings"},
//                     {"आप कैसे हैं? (Aap kaise hain?)", "How are you?"},
//                     {"मेरा नाम क्या है? (Mera naam kya hai?)", "What is my name?"},
//                     {"धन्यवाद (Dhanyavaad)", "Thank you"},
//                     {"सुप्रभात (Suprabhaat)", "Good morning"}
//                 };
//                 for (int i = 0; i < hiCards.length; i++) {
//                     Flashcard fc = new Flashcard();
//                     fc.setDeck(hiDeck);
//                     fc.setQuestion(hiCards[i][0]);
//                     fc.setAnswer(hiCards[i][1]);
//                     fc.setOrderIndex(i + 1);
//                     flashcardRepository.save(fc);
//                 }
//             }
//         }

//         // 6. Seed Tamil Basics Deck if missing
//         if (taTrack != null && studyDeckRepository.findByTitleContaining("Tamil Basics").isEmpty()) {
//             SystemUser adminUser = systemUserRepository.findByUsername("admin")
//                     .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
//             if (adminUser != null) {
//                 StudyDeck taDeck = new StudyDeck();
//                 taDeck.setTitle("Tamil Basics");
//                 taDeck.setDescription("Core Tamil vocabulary and everyday conversational phrases.");
//                 taDeck.setUser(adminUser);
//                 taDeck.setLanguage(taTrack);
//                 taDeck.setVisibility("PUBLIC");
//                 taDeck = studyDeckRepository.save(taDeck);

//                 String[][] taCards = {
//                     {"வணக்கம் (Vanakkam)", "Hello / Greetings"},
//                     {"எப்படி இருக்கிறீர்கள்? (Eppadi irukkireergal?)", "How are you?"},
//                     {"உங்கள் பெயர் என்ன? (Ungal peyar enna?)", "What is your name?"},
//                     {"நன்றி (Nandri)", "Thank you"},
//                     {"காலை வணக்கம் (Kaalai Vanakkam)", "Good morning"}
//                 };
//                 for (int i = 0; i < taCards.length; i++) {
//                     Flashcard fc = new Flashcard();
//                     fc.setDeck(taDeck);
//                     fc.setQuestion(taCards[i][0]);
//                     fc.setAnswer(taCards[i][1]);
//                     fc.setOrderIndex(i + 1);
//                     flashcardRepository.save(fc);
//                 }
//             }
//         }

//         // 7. Seed Malayalam Basics Deck if missing
//         if (mlTrack != null && studyDeckRepository.findByTitleContaining("Malayalam Basics").isEmpty()) {
//             SystemUser adminUser = systemUserRepository.findByUsername("admin")
//                     .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
//             if (adminUser != null) {
//                 StudyDeck mlDeck = new StudyDeck();
//                 mlDeck.setTitle("Malayalam Basics");
//                 mlDeck.setDescription("Core Malayalam vocabulary and phrases for beginners.");
//                 mlDeck.setUser(adminUser);
//                 mlDeck.setLanguage(mlTrack);
//                 mlDeck.setVisibility("PUBLIC");
//                 mlDeck = studyDeckRepository.save(mlDeck);

//                 String[][] mlCards = {
//                     {"നമസ്കാരം (Namaskaram)", "Hello / Greetings"},
//                     {"സുഖമാണോ? (Sukhamano?)", "How are you?"},
//                     {"പേരെന്താണ്? (Perenthanu?)", "What is your name?"},
//                     {"നന്ദി (Nandi)", "Thank you"},
//                     {"സുപ്രഭാതം (Suprabhatham)", "Good morning"}
//                 };
//                 for (int i = 0; i < mlCards.length; i++) {
//                     Flashcard fc = new Flashcard();
//                     fc.setDeck(mlDeck);
//                     fc.setQuestion(mlCards[i][0]);
//                     fc.setAnswer(mlCards[i][1]);
//                     fc.setOrderIndex(i + 1);
//                     flashcardRepository.save(fc);
//                 }
//             }
//         }

//         // 8. Auto-migrate existing learners in database to LearnerLanguage table
//         for (SystemUser u : systemUserRepository.findAll()) {
//             if (u.getLearningLanguage() != null && !u.getLearningLanguage().trim().isEmpty()) {
//                 String ll = u.getLearningLanguage().trim();
//                 if (u.getNativeLanguage() == null || !u.getNativeLanguage().equalsIgnoreCase(ll)) {
//                     languageTrackRepository.findByLanguageName(ll).stream().findFirst().ifPresent(t -> {
//                         if (!learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, t)) {
//                             learnerLanguageRepository.save(new LearnerLanguage(u, t));
//                         }
//                     });
//                 }
//             }
//             if (u.getEnrolledLanguages() != null) {
//                 for (LanguageTrack legacyTrack : u.getEnrolledLanguages()) {
//                     if (legacyTrack != null && (u.getNativeLanguage() == null || !u.getNativeLanguage().equalsIgnoreCase(legacyTrack.getLanguageName()))) {
//                         if (!learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, legacyTrack)) {
//                             learnerLanguageRepository.save(new LearnerLanguage(u, legacyTrack));
//                         }
//                     }
//                 }
//             }
//         }
//     }

// }







package com.example.demo.config;

import com.example.demo.entity.Flashcard;
import com.example.demo.entity.LanguageTrack;
import com.example.demo.entity.StudyDeck;
import com.example.demo.entity.SystemUser;
import com.example.demo.repository.FlashcardRepository;
import com.example.demo.repository.LanguageTrackRepository;
import com.example.demo.repository.StudyDeckRepository;
import com.example.demo.repository.SystemUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.demo.entity.LearnerLanguage;
import com.example.demo.repository.LearnerLanguageRepository;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private SystemUserRepository systemUserRepository;

    @Autowired
    private LanguageTrackRepository languageTrackRepository;

    @Autowired
    private LearnerLanguageRepository learnerLanguageRepository;

    @Autowired
    private StudyDeckRepository studyDeckRepository;

    @Autowired
    private FlashcardRepository flashcardRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // 1. Ensure any seed users with plaintext passwords are properly BCrypt encoded
        List<SystemUser> allUsers = systemUserRepository.findAll();
        for (SystemUser u : allUsers) {
            String pwd = u.getPassword();
            if (pwd != null && !pwd.startsWith("$2a$") && !pwd.startsWith("$2b$") && !pwd.startsWith("$2y$")) {
                u.setPassword(passwordEncoder.encode(pwd));
                systemUserRepository.save(u);
            }
        }

        // Seed initial users if they do not exist
        if (!systemUserRepository.existsByUsername("admin") && !systemUserRepository.existsByEmail("admin@langloop.com")) {
            SystemUser admin = new SystemUser();
            admin.setUsername("admin");
            admin.setFullName("System Admin");
            admin.setEmail("admin@langloop.com");
            admin.setPassword(passwordEncoder.encode("Admin@1234"));
            admin.setRole("ADMIN");
            admin.setNativeLanguage("Tamil");
            systemUserRepository.save(admin);
        }

        if (!systemUserRepository.existsByUsername("linguist") && !systemUserRepository.existsByEmail("linguist@langloop.com")) {
            SystemUser linguist = new SystemUser();
            linguist.setUsername("linguist");
            linguist.setFullName("Linguist User");
            linguist.setEmail("linguist@langloop.com");
            linguist.setPassword(passwordEncoder.encode("Linguist@1234"));
            linguist.setRole("LINGUIST");
            linguist.setNativeLanguage("Tamil");
            systemUserRepository.save(linguist);
        }

        if (!systemUserRepository.existsByUsername("learner") && !systemUserRepository.existsByEmail("learner@langloop.com")) {
            SystemUser learner = new SystemUser();
            learner.setUsername("learner");
            learner.setFullName("Learner User");
            learner.setEmail("learner@langloop.com");
            learner.setPassword(passwordEncoder.encode("Learner@1234"));
            learner.setRole("LEARNER");
            learner.setNativeLanguage("Tamil");
            learner.setLearningLanguage("English");
            systemUserRepository.save(learner);
        }

        // Ensure existing learner users have nativeLanguage = Tamil & learningLanguage = English
        systemUserRepository.findByUsername("learner1").ifPresent(l -> {
            if (l.getNativeLanguage() == null || l.getNativeLanguage().trim().isEmpty()) {
                l.setNativeLanguage("Tamil");
            }
            if (l.getLearningLanguage() == null || l.getLearningLanguage().trim().isEmpty()) {
                l.setLearningLanguage("English");
            }
            systemUserRepository.save(l);
        });

        systemUserRepository.findByUsername("learner").ifPresent(l -> {
            if (l.getNativeLanguage() == null || l.getNativeLanguage().trim().isEmpty()) {
                l.setNativeLanguage("Tamil");
            }
            if (l.getLearningLanguage() == null || l.getLearningLanguage().trim().isEmpty()) {
                l.setLearningLanguage("English");
            }
            systemUserRepository.save(l);
        });

        // 2. Seed language tracks if table is empty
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

        // Seed Hindi track if missing
        if (languageTrackRepository.findByLanguageName("Hindi").isEmpty()) {
            LanguageTrack hiBeginner = new LanguageTrack();
            hiBeginner.setLanguageName("Hindi");
            hiBeginner.setIsoCode("hi");
            hiBeginner.setProficiencyLevel("BEGINNER");
            hiBeginner.setDescription("Learn basic Hindi vocabulary, devanagari script, and everyday conversation.");
            languageTrackRepository.save(hiBeginner);
        }

        // Seed Malayalam track if missing
        if (languageTrackRepository.findByLanguageName("Malayalam").isEmpty()) {
            LanguageTrack mlBeginner = new LanguageTrack();
            mlBeginner.setLanguageName("Malayalam");
            mlBeginner.setIsoCode("ml");
            mlBeginner.setProficiencyLevel("BEGINNER");
            mlBeginner.setDescription("Learn essential Malayalam phrases, vocabulary, and daily communication.");
            languageTrackRepository.save(mlBeginner);
        }

        // Ensure learners have multiple learning languages enrolled in LearnerLanguage (English, Hindi, Malayalam)
        // while preserving native language (Tamil) strictly separate.
        LanguageTrack enTrack = languageTrackRepository.findByIsoCode("en").stream()
                .filter(t -> "BEGINNER".equalsIgnoreCase(t.getProficiencyLevel()))
                .findFirst()
                .orElse(null);

        LanguageTrack hiTrack = languageTrackRepository.findByLanguageName("Hindi").stream()
                .findFirst()
                .orElse(null);

        LanguageTrack mlTrack = languageTrackRepository.findByLanguageName("Malayalam").stream()
                .findFirst()
                .orElse(null);

        LanguageTrack taTrack = languageTrackRepository.findByLanguageName("Tamil").stream()
                .findFirst()
                .orElse(null);

        // Seed enrollments for learner1 and learner
        for (String learnerUsername : List.of("learner1", "learner")) {
            systemUserRepository.findByUsername(learnerUsername).ifPresent(u -> {
                u.setNativeLanguage("Tamil");
                u.setLearningLanguage("English");
                systemUserRepository.save(u);

                for (LanguageTrack trk : java.util.Arrays.asList(enTrack, hiTrack, mlTrack)) {
                    if (trk != null && !learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, trk)) {
                        LearnerLanguage ll = new LearnerLanguage(u, trk);
                        learnerLanguageRepository.save(ll);
                    }
                }
            });
        }

        // 3. Seed / Update sample English Beginner cards for Admin Test Deck
        String[][] sampleCards = {
            {"How are you?", "நஙகள எபபட இரககறரகள?"},
            {"What is your name?", "உஙகள பயர எனன?"},
            {"My name is Anu.", "என பயர அன."},
            {"Where are you from?", "நஙகள எஙகரநத வரகறரகள?"},
            {"I am fine.", "நன நனறக இரககறன."},
            {"Thank you.", "நனற."},
            {"Please help me.", "தயவசயத எனகக உதவஙகள."},
            {"Good morning.", "கல வணககம."},
            {"Good night.", "இனய இரவ வணககம."},
            {"See you tomorrow.", "நள சநதபபம."}
        };

        List<StudyDeck> adminDecks = studyDeckRepository.findByTitleContaining("Admin Test Deck");
        StudyDeck adminDeck = null;
        if (!adminDecks.isEmpty()) {
            adminDeck = adminDecks.get(0);
        } else {
            SystemUser adminUser = systemUserRepository.findByUsername("admin1")
                    .orElseGet(() -> systemUserRepository.findByUsername("admin").orElse(null));
            if (adminUser != null) {
                adminDeck = new StudyDeck();
                adminDeck.setTitle("Admin Test Deck");
                adminDeck.setDescription("A test study deck created by the administrator to verify deck management functionality.");
                adminDeck.setUser(adminUser);
                adminDeck.setVisibility("PUBLIC");
                adminDeck = studyDeckRepository.save(adminDeck);
            }
        }

        if (adminDeck != null) {
            if (adminDeck.getLanguage() == null && enTrack != null) {
                adminDeck.setLanguage(enTrack);
                adminDeck = studyDeckRepository.save(adminDeck);
            }

            List<Flashcard> existingAdminCards = flashcardRepository.findByDeck(adminDeck);

            // If card 1 has legacy English-only content, update it in place to preserve foreign keys
            if (!existingAdminCards.isEmpty()) {
                Flashcard firstCard = existingAdminCards.get(0);
                if (!sampleCards[0][0].equalsIgnoreCase(firstCard.getQuestion()) ||
                    !sampleCards[0][1].equals(firstCard.getAnswer())) {
                    firstCard.setQuestion(sampleCards[0][0]);
                    firstCard.setAnswer(sampleCards[0][1]);
                    firstCard.setOrderIndex(1);
                    flashcardRepository.save(firstCard);
                }
            }

            // Refresh existing list
            existingAdminCards = flashcardRepository.findByDeck(adminDeck);

            for (int i = 0; i < sampleCards.length; i++) {
                final String q = sampleCards[i][0];
                final String a = sampleCards[i][1];
                final int order = i + 1;

                java.util.Optional<Flashcard> matchingCard = existingAdminCards.stream()
                        .filter(c -> c.getQuestion().equalsIgnoreCase(q))
                        .findFirst();

                if (matchingCard.isPresent()) {
                    Flashcard card = matchingCard.get();
                    if (!a.equals(card.getAnswer())) {
                        card.setAnswer(a);
                        flashcardRepository.save(card);
                    }
                } else {
                    Flashcard card = new Flashcard();
                    card.setDeck(adminDeck);
                    card.setQuestion(q);
                    card.setAnswer(a);
                    card.setOrderIndex(order);
                    flashcardRepository.save(card);
                }
            }
        }

        // 4. Update Linguist Test Deck cards to English -> Tamil as well
        List<StudyDeck> linguistDecks = studyDeckRepository.findByTitleContaining("Linguist Test Deck");
        if (!linguistDecks.isEmpty()) {
            StudyDeck linguistDeck = linguistDecks.get(0);
            if (linguistDeck.getLanguage() == null && enTrack != null) {
                linguistDeck.setLanguage(enTrack);
                studyDeckRepository.save(linguistDeck);
            }

            List<Flashcard> lCards = flashcardRepository.findByDeck(linguistDeck);
            for (Flashcard lc : lCards) {
                if (lc.getQuestion() != null && lc.getQuestion().toLowerCase().contains("how are you doing")) {
                    lc.setQuestion("How are you?");
                    lc.setAnswer("நஙகள எபபட இரககறரகள?");
                    flashcardRepository.save(lc);
                } else if (lc.getQuestion() != null && lc.getQuestion().equalsIgnoreCase("what is your name?")) {
                    lc.setAnswer("உஙகள பயர எனன?");
                    flashcardRepository.save(lc);
                }
            }
        }

        // 5. Seed Hindi Basics Deck if missing
        if (hiTrack != null && studyDeckRepository.findByTitleContaining("Hindi Basics").isEmpty()) {
            SystemUser adminUser = systemUserRepository.findByUsername("admin")
                    .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
            if (adminUser != null) {
                StudyDeck hiDeck = new StudyDeck();
                hiDeck.setTitle("Hindi Basics");
                hiDeck.setDescription("Core Hindi vocabulary and phrases for beginners.");
                hiDeck.setUser(adminUser);
                hiDeck.setLanguage(hiTrack);
                hiDeck.setVisibility("PUBLIC");
                hiDeck = studyDeckRepository.save(hiDeck);

                String[][] hiCards = {
                    {"नमस्ते (Namaste)", "Hello / Greetings"},
                    {"आप कैसे हैं? (Aap kaise hain?)", "How are you?"},
                    {"मेरा नाम क्या है? (Mera naam kya hai?)", "What is my name?"},
                    {"धन्यवाद (Dhanyavaad)", "Thank you"},
                    {"सुप्रभात (Suprabhaat)", "Good morning"}
                };
                for (int i = 0; i < hiCards.length; i++) {
                    Flashcard fc = new Flashcard();
                    fc.setDeck(hiDeck);
                    fc.setQuestion(hiCards[i][0]);
                    fc.setAnswer(hiCards[i][1]);
                    fc.setOrderIndex(i + 1);
                    flashcardRepository.save(fc);
                }
            }
        }

        // 6. Seed Tamil Basics Deck if missing
        if (taTrack != null && studyDeckRepository.findByTitleContaining("Tamil Basics").isEmpty()) {
            SystemUser adminUser = systemUserRepository.findByUsername("admin")
                    .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
            if (adminUser != null) {
                StudyDeck taDeck = new StudyDeck();
                taDeck.setTitle("Tamil Basics");
                taDeck.setDescription("Core Tamil vocabulary and everyday conversational phrases.");
                taDeck.setUser(adminUser);
                taDeck.setLanguage(taTrack);
                taDeck.setVisibility("PUBLIC");
                taDeck = studyDeckRepository.save(taDeck);

                String[][] taCards = {
                    {"வணக்கம் (Vanakkam)", "Hello / Greetings"},
                    {"எப்படி இருக்கிறீர்கள்? (Eppadi irukkireergal?)", "How are you?"},
                    {"உங்கள் பெயர் என்ன? (Ungal peyar enna?)", "What is your name?"},
                    {"நன்றி (Nandri)", "Thank you"},
                    {"காலை வணக்கம் (Kaalai Vanakkam)", "Good morning"}
                };
                for (int i = 0; i < taCards.length; i++) {
                    Flashcard fc = new Flashcard();
                    fc.setDeck(taDeck);
                    fc.setQuestion(taCards[i][0]);
                    fc.setAnswer(taCards[i][1]);
                    fc.setOrderIndex(i + 1);
                    flashcardRepository.save(fc);
                }
            }
        }

        // 7. Seed Malayalam Basics Deck if missing
        if (mlTrack != null && studyDeckRepository.findByTitleContaining("Malayalam Basics").isEmpty()) {
            SystemUser adminUser = systemUserRepository.findByUsername("admin")
                    .orElseGet(() -> systemUserRepository.findByUsername("admin1").orElse(null));
            if (adminUser != null) {
                StudyDeck mlDeck = new StudyDeck();
                mlDeck.setTitle("Malayalam Basics");
                mlDeck.setDescription("Core Malayalam vocabulary and phrases for beginners.");
                mlDeck.setUser(adminUser);
                mlDeck.setLanguage(mlTrack);
                mlDeck.setVisibility("PUBLIC");
                mlDeck = studyDeckRepository.save(mlDeck);

                String[][] mlCards = {
                    {"നമസ്കാരം (Namaskaram)", "Hello / Greetings"},
                    {"സുഖമാണോ? (Sukhamano?)", "How are you?"},
                    {"പേരെന്താണ്? (Perenthanu?)", "What is your name?"},
                    {"നന്ദി (Nandi)", "Thank you"},
                    {"സുപ്രഭാതം (Suprabhatham)", "Good morning"}
                };
                for (int i = 0; i < mlCards.length; i++) {
                    Flashcard fc = new Flashcard();
                    fc.setDeck(mlDeck);
                    fc.setQuestion(mlCards[i][0]);
                    fc.setAnswer(mlCards[i][1]);
                    fc.setOrderIndex(i + 1);
                    flashcardRepository.save(fc);
                }
            }
        }

        // 8. Auto-migrate existing learners in database to LearnerLanguage table
        for (SystemUser u : systemUserRepository.findAll()) {
            if (u.getLearningLanguage() != null && !u.getLearningLanguage().trim().isEmpty()) {
                String ll = u.getLearningLanguage().trim();
                if (u.getNativeLanguage() == null || !u.getNativeLanguage().equalsIgnoreCase(ll)) {
                    languageTrackRepository.findByLanguageName(ll).stream().findFirst().ifPresent(t -> {
                        if (!learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, t)) {
                            learnerLanguageRepository.save(new LearnerLanguage(u, t));
                        }
                    });
                }
            }
            if (u.getEnrolledLanguages() != null) {
                for (LanguageTrack legacyTrack : u.getEnrolledLanguages()) {
                    if (legacyTrack != null && (u.getNativeLanguage() == null || !u.getNativeLanguage().equalsIgnoreCase(legacyTrack.getLanguageName()))) {
                        if (!learnerLanguageRepository.existsByLearnerAndLanguageTrack(u, legacyTrack)) {
                            learnerLanguageRepository.save(new LearnerLanguage(u, legacyTrack));
                        }
                    }
                }
            }
        }
    }

}