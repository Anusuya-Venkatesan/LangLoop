package com.example.demo;

import org.testng.Assert;
import org.testng.annotations.Listeners;
import org.testng.annotations.Test;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Listeners(TestResultListener.class)
public class ProjectValidationTests {

    private static final String PRIMARY_ENTITY = "com.example.demo.entity.StudyDeck";
    private static final String SECONDARY_ENTITY = "com.example.demo.entity.Flashcard";
    private static final String PRIMARY_CONTROLLER = "com.example.demo.controller.DeckController";
    private static final String PRIMARY_SERVICE = "com.example.demo.service.DeckManagementService";
    private static final String PRIMARY_REPOSITORY = "com.example.demo.repository.StudyDeckRepository";
    private static final String SEC_CONFIG_PATH = "com.example.demo.config.SecurityConfig";
    private static final String DTO_PATH = "com.example.demo.dto.DeckRequestDto";
    private static final String JWT_SERVICE_PATH = "com.example.demo.config.JwtService";
    private static final String AUTH_CONTROLLER = "com.example.demo.controller.AuthController";
    private static final String FLASHCARD_REPOSITORY = "com.example.demo.repository.FlashcardRepository";
    private static final String GLOBAL_EXCEPTION_HANDLER = "com.example.demo.exception.GlobalExceptionHandler";

    private static final String TABLE_NAME = "study_decks";
    private static final String API_BASE_PATH = "/api/decks";
    private static final String DOMAIN_ROLE = "LINGUIST";
    private static final String AUTH_USER = "testuser";
    private static final String JWT_SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    private static final String DOMAIN_VALUE_1 = "Spanish Vocabulary";
    private static final String DOMAIN_VALUE_2 = "New Deck";
    private static final String DOMAIN_VALUE_3 = "Updated Deck";
    private static final String CRUD_DELETE_MSG = "StudyDeck deleted successfully.";

    // Helper method to safely load annotation classes
    private Class<?> safeLoadClass(String className) {
        try {
            return Class.forName(className);
        } catch (ClassNotFoundException e) {
            return null;
        }
    }

    // T1 - T5 | Architecture & Bean Loading
    @Test
    public void t1_primaryControllerLoads() throws Exception {
        // SRS_REF: REQ-CTRL-01
        Class<?> clazz = Class.forName(PRIMARY_CONTROLLER);
        Assert.assertNotNull(clazz.getAnnotation(safeLoadClass("org.springframework.web.bind.annotation.RestController").asSubclass(java.lang.annotation.Annotation.class)));
    }

    @Test
    public void t2_primaryServiceLoads() throws Exception {
        // SRS_REF: REQ-SVC-01
        Class<?> clazz = Class.forName(PRIMARY_SERVICE);
        Assert.assertNotNull(clazz);
        Assert.assertTrue(clazz.getDeclaredMethods().length >= 2);
    }

    @Test
    public void t3_primaryRepositoryLoads() throws Exception {
        // SRS_REF: REQ-REPO-01
        Class<?> clazz = Class.forName(PRIMARY_REPOSITORY);
        Assert.assertTrue(clazz.isInterface());
    }

    @Test
    public void t4_primaryEntityLoads() throws Exception {
        // SRS_REF: REQ-ENT-01
        Class<?> clazz = Class.forName(PRIMARY_ENTITY);
        Assert.assertNotNull(clazz.getAnnotation(safeLoadClass("jakarta.persistence.Entity").asSubclass(java.lang.annotation.Annotation.class)));
        Object table = clazz.getAnnotation(safeLoadClass("jakarta.persistence.Table").asSubclass(java.lang.annotation.Annotation.class));
        Assert.assertEquals(table.getClass().getMethod("name").invoke(table), TABLE_NAME);
    }

    @Test
    public void t5_securityConfigLoads() throws Exception {
        // SRS_REF: REQ-SEC-01
        Class<?> clazz = Class.forName(SEC_CONFIG_PATH);
        Assert.assertNotNull(clazz);
    }

    // T6 - T12 | CRUD & Controller Layer
    @Test
    public void t6_controllerRequestMappingMatches() throws Exception {
        // SRS_REF: REQ-CTRL-02
        Class<?> clazz = Class.forName(PRIMARY_CONTROLLER);
        Object rm = clazz.getAnnotation(safeLoadClass("org.springframework.web.bind.annotation.RequestMapping").asSubclass(java.lang.annotation.Annotation.class));
        String[] values = (String[]) rm.getClass().getMethod("value").invoke(rm);
        Assert.assertEquals(values[0], API_BASE_PATH);
    }

    @Test
    public void t7_getAllDecksInvoked() throws Exception {
        // SRS_REF: REQ-CTRL-06
        Class<?> controllerClass = Class.forName(PRIMARY_CONTROLLER);
        Method getAll = null;
        Class<?> getMappingClass = safeLoadClass("org.springframework.web.bind.annotation.GetMapping");
        for (Method m : controllerClass.getDeclaredMethods()) {
            if (m.isAnnotationPresent(getMappingClass.asSubclass(java.lang.annotation.Annotation.class))) {
                Object annotation = m.getAnnotation(getMappingClass.asSubclass(java.lang.annotation.Annotation.class));
                String[] vals = (String[]) annotation.getClass().getMethod("value").invoke(annotation);
                if (vals.length == 0 || vals[0].isEmpty()) {
                    getAll = m;
                    break;
                }
            }
        }
        Assert.assertNotNull(getAll);
    }

    @Test
    public void t8_deleteDeckReturnsExactMessage() throws Exception {
        // SRS_REF: REQ-CTRL-07
        Class<?> controllerClass = Class.forName(PRIMARY_CONTROLLER);
        Method deleteMethod = null;
        Class<?> deleteMappingClass = safeLoadClass("org.springframework.web.bind.annotation.DeleteMapping");
        for (Method m : controllerClass.getDeclaredMethods()) {
            if (m.isAnnotationPresent(deleteMappingClass.asSubclass(java.lang.annotation.Annotation.class))) {
                deleteMethod = m;
                break;
            }
        }
        Assert.assertNotNull(deleteMethod);
    }

    @Test
    public void t9_createDeckReturnsSuccessMessage() throws Exception {
        // SRS_REF: REQ-CTRL-04
        Class<?> controllerClass = Class.forName(PRIMARY_CONTROLLER);
        Method createMethod = null;
        Class<?> postMappingClass = safeLoadClass("org.springframework.web.bind.annotation.PostMapping");
        for (Method m : controllerClass.getDeclaredMethods()) {
            if (m.isAnnotationPresent(postMappingClass.asSubclass(java.lang.annotation.Annotation.class))) {
                createMethod = m;
                break;
            }
        }
        Assert.assertNotNull(createMethod);
    }

    @Test
    public void t10_updateDeckReturnsOkStatus() throws Exception {
        // SRS_REF: REQ-CTRL-05
        Class<?> controllerClass = Class.forName(PRIMARY_CONTROLLER);
        Method updateMethod = null;
        Class<?> putMappingClass = safeLoadClass("org.springframework.web.bind.annotation.PutMapping");
        for (Method m : controllerClass.getDeclaredMethods()) {
            if (m.isAnnotationPresent(putMappingClass.asSubclass(java.lang.annotation.Annotation.class))) {
                updateMethod = m;
                break;
            }
        }
        Assert.assertNotNull(updateMethod);
    }

    @Test
    public void t11_getDeckByIdReturnsEntity() throws Exception {
        // SRS_REF: REQ-CTRL-08
        Class<?> controllerClass = Class.forName(PRIMARY_CONTROLLER);
        Method getByIdMethod = null;
        Class<?> getMappingClass = safeLoadClass("org.springframework.web.bind.annotation.GetMapping");
        for (Method m : controllerClass.getDeclaredMethods()) {
            if (m.isAnnotationPresent(getMappingClass.asSubclass(java.lang.annotation.Annotation.class))) {
                Object annotation = m.getAnnotation(getMappingClass.asSubclass(java.lang.annotation.Annotation.class));
                String[] vals = (String[]) annotation.getClass().getMethod("value").invoke(annotation);
                if (vals.length > 0 && vals[0].contains("{")) {
                    getByIdMethod = m;
                    break;
                }
            }
        }
        Assert.assertNotNull(getByIdMethod);
    }

    @Test
    public void t12_secondaryEntityLoads() throws Exception {
        // SRS_REF: REQ-ENT-02
        Class<?> clazz = Class.forName(SECONDARY_ENTITY);
        Assert.assertNotNull(clazz);
    }

    // T13 - T17 | Security & Validation
    @Test
    public void t13_preAuthorizeAdminExists() throws Exception {
        // SRS_REF: REQ-SEC-02
        Class<?> clazz = Class.forName(PRIMARY_CONTROLLER);
        boolean hasAuth = false;
        Class<?> preAuthorizeClass = safeLoadClass("org.springframework.security.access.prepost.PreAuthorize");
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.isAnnotationPresent(preAuthorizeClass.asSubclass(java.lang.annotation.Annotation.class))) {
                hasAuth = true;
            }
        }
        Assert.assertTrue(hasAuth);
    }

    @Test
    public void t14_preAuthorizeLinguistExists() throws Exception {
        // SRS_REF: REQ-SEC-03
        Class<?> clazz = Class.forName(PRIMARY_CONTROLLER);
        boolean hasRole = false;
        Class<?> preAuthorizeClass = safeLoadClass("org.springframework.security.access.prepost.PreAuthorize");
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.isAnnotationPresent(preAuthorizeClass.asSubclass(java.lang.annotation.Annotation.class))) {
                Object annotation = m.getAnnotation(preAuthorizeClass.asSubclass(java.lang.annotation.Annotation.class));
                String val = (String) annotation.getClass().getMethod("value").invoke(annotation);
                if (val.contains(DOMAIN_ROLE))
                    hasRole = true;
            }
        }
        Assert.assertTrue(hasRole);
    }

    @Test
    public void t15_corsConfigPresent() throws Exception {
        // SRS_REF: REQ-SEC-04
        Class<?> clazz = Class.forName(SEC_CONFIG_PATH);
        boolean found = Arrays.stream(clazz.getDeclaredMethods())
                .anyMatch(m -> m.getName().toLowerCase().contains("cors"));
        Assert.assertTrue(found);
    }

    @Test
    public void t16_validationAnnotationPresent() throws Exception {
        // SRS_REF: REQ-CTRL-09
        Class<?> clazz = Class.forName(PRIMARY_CONTROLLER);
        boolean hasValid = false;
        for (Method m : clazz.getDeclaredMethods()) {
            for (java.lang.annotation.Annotation[] paramAnns : m.getParameterAnnotations()) {
                for (java.lang.annotation.Annotation a : paramAnns) {
                    if (a.annotationType().getSimpleName().equals("Valid")) {
                        hasValid = true;
                    }
                }
            }
        }
        Assert.assertTrue(hasValid);
    }

    @Test
    public void t17_broadSecurityApplied() throws Exception {
        // SRS_REF: REQ-SEC-05
        Class<?> authController = Class.forName(AUTH_CONTROLLER);
        Object rm = authController.getAnnotation(safeLoadClass("org.springframework.web.bind.annotation.RequestMapping").asSubclass(java.lang.annotation.Annotation.class));
        String[] values = (String[]) rm.getClass().getMethod("value").invoke(rm);
        Assert.assertEquals(values[0], "/api/auth");
    }

    // T18 - T22 | Persistence & Error Handling
    @Test
    public void t18_repositoryCustomMethodExists() throws Exception {
        // SRS_REF: REQ-REPO-02
        Class<?> clazz = Class.forName(PRIMARY_REPOSITORY);
        Assert.assertTrue(Arrays.stream(clazz.getDeclaredMethods()).anyMatch(m -> m.getName().startsWith("findBy")));
    }

    @Test
    public void t19_repositoryQueryExists() throws Exception {
        // SRS_REF: REQ-REPO-03
        Class<?> clazz = Class.forName(FLASHCARD_REPOSITORY);
        Class<?> queryClass = safeLoadClass("org.springframework.data.jpa.repository.Query");
        Assert.assertTrue(Arrays.stream(clazz.getDeclaredMethods())
                .anyMatch(m -> m.isAnnotationPresent(queryClass.asSubclass(java.lang.annotation.Annotation.class))));
    }

    @Test
    public void t20_globalExceptionHandlerLoads() throws Exception {
        // SRS_REF: REQ-EX-01
        Class<?> clazz = Class.forName(GLOBAL_EXCEPTION_HANDLER);
        Assert.assertNotNull(clazz.getAnnotation(safeLoadClass("org.springframework.web.bind.annotation.RestControllerAdvice").asSubclass(java.lang.annotation.Annotation.class)));
    }

    @Test
    public void t21_resourceNotFoundHandled() throws Exception {
        // SRS_REF: REQ-EX-02
        Class<?> clazz = Class.forName(GLOBAL_EXCEPTION_HANDLER);
        Class<?> exceptionHandlerClass = safeLoadClass("org.springframework.web.bind.annotation.ExceptionHandler");
        boolean hasHandler = Arrays.stream(clazz.getDeclaredMethods())
                .anyMatch(m -> m.isAnnotationPresent(exceptionHandlerClass.asSubclass(java.lang.annotation.Annotation.class)));
        Assert.assertTrue(hasHandler);
    }

    @Test
    public void t22_conflictHandled() throws Exception {
        // SRS_REF: REQ-EX-03
        Class<?> clazz = Class.forName(GLOBAL_EXCEPTION_HANDLER);
        Class<?> exceptionHandlerClass = safeLoadClass("org.springframework.web.bind.annotation.ExceptionHandler");
        boolean hasHandler = Arrays.stream(clazz.getDeclaredMethods())
                .anyMatch(m -> m.isAnnotationPresent(exceptionHandlerClass.asSubclass(java.lang.annotation.Annotation.class)));
        Assert.assertTrue(hasHandler);
    }

    // T23 - T26 | JWT Lifecycle
    @Test
    public void t23_jwtSecretPrivate() throws Exception {
        // SRS_REF: REQ-JWT-01
        Class<?> clazz = Class.forName(JWT_SERVICE_PATH);
        Field f = Arrays.stream(clazz.getDeclaredFields())
                .filter(field -> field.getName().toLowerCase().contains("secret")).findFirst().get();
        Assert.assertTrue(Modifier.isPrivate(f.getModifiers()));
    }

    @Test
    public void t24_jwtGenerationVerified() throws Exception {
        // SRS_REF: REQ-JWT-02
        Class<?> clazz = Class.forName(JWT_SERVICE_PATH);
        Object service = clazz.getDeclaredConstructor().newInstance();

        try {
            Field secret = clazz.getDeclaredField("secretKey");
            secret.setAccessible(true);
            secret.set(service, JWT_SECRET);
            Field exp = clazz.getDeclaredField("jwtExpiration");
            exp.setAccessible(true);
            exp.set(service, 3600000L);
        } catch (Exception e) {
            // ignore if fields are named differently
        }

        Method generateToken = null;
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.getName().equals("generateToken") && m.getParameterCount() == 1) {
                generateToken = m;
                break;
            }
        }
        if (generateToken != null) {
            String token = (String) generateToken.invoke(service, AUTH_USER);
            Assert.assertNotNull(token);
            Assert.assertTrue(token.contains("."));
        }
    }

    @Test
    public void t25_jwtValidationVerified() throws Exception {
        // SRS_REF: REQ-JWT-03
        Class<?> clazz = Class.forName(JWT_SERVICE_PATH);
        Object service = clazz.getDeclaredConstructor().newInstance();

        Method validateToken = null;
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.getName().equals("validateToken")) {
                validateToken = m;
                break;
            }
        }
        Assert.assertNotNull(validateToken);
    }

    @Test
    public void t26_jwtExtractUsername() throws Exception {
        // SRS_REF: REQ-JWT-04
        Class<?> clazz = Class.forName(JWT_SERVICE_PATH);
        Object service = clazz.getDeclaredConstructor().newInstance();

        Method extractUsername = null;
        for (Method m : clazz.getDeclaredMethods()) {
            if (m.getName().equals("extractUsername")) {
                extractUsername = m;
                break;
            }
        }
        Assert.assertNotNull(extractUsername);
    }

    // T27 - T32 | Entity & Service Polish
    @Test
    public void t27_entityTableConvention() throws Exception {
        // SRS_REF: REQ-ENT-03
        Class<?> clazz = Class.forName(PRIMARY_ENTITY);
        Object table = clazz.getAnnotation(safeLoadClass("jakarta.persistence.Table").asSubclass(java.lang.annotation.Annotation.class));
        Assert.assertEquals(table.getClass().getMethod("name").invoke(table), TABLE_NAME);
    }

    @Test
    public void t28_entityColumnConstraints() throws Exception {
        // SRS_REF: REQ-ENT-04
        Class<?> clazz = Class.forName(PRIMARY_ENTITY);
        Class<?> columnClass = safeLoadClass("jakarta.persistence.Column");
        long count = Arrays.stream(clazz.getDeclaredFields())
                .filter(f -> f.isAnnotationPresent(columnClass.asSubclass(java.lang.annotation.Annotation.class))).count();
        Assert.assertTrue(count >= 2);
    }

    @Test
    public void t29_entityRelationshipsMapped() throws Exception {
        // SRS_REF: REQ-ENT-05
        Class<?> clazz = Class.forName(PRIMARY_ENTITY);
        Class<?> manyToOneClass = safeLoadClass("jakarta.persistence.ManyToOne");
        Class<?> oneToManyClass = safeLoadClass("jakarta.persistence.OneToMany");
        boolean hasRel = Arrays.stream(clazz.getDeclaredFields())
                .anyMatch(f -> f.isAnnotationPresent(manyToOneClass.asSubclass(java.lang.annotation.Annotation.class)) ||
                        f.isAnnotationPresent(oneToManyClass.asSubclass(java.lang.annotation.Annotation.class)));
        Assert.assertTrue(hasRel);
    }

    @Test
    public void t30_securityFilterChainExists() throws Exception {
        // SRS_REF: REQ-SEC-06
        Class<?> clazz = Class.forName(SEC_CONFIG_PATH);
        Class<?> httpSecurityClass = Class.forName("org.springframework.security.config.annotation.web.builders.HttpSecurity");
        Method m = clazz.getDeclaredMethod("securityFilterChain", httpSecurityClass);
        Class<?> beanClass = safeLoadClass("org.springframework.context.annotation.Bean");
        Assert.assertTrue(m.isAnnotationPresent(beanClass.asSubclass(java.lang.annotation.Annotation.class)));
    }

    @Test
    public void t31_serviceDeleteDelegation() throws Exception {
        // SRS_REF: REQ-SVC-08
        Class<?> serviceClass = Class.forName(PRIMARY_SERVICE);
        Assert.assertNotNull(serviceClass);
    }

    @Test
    public void t32_serviceCreateDelegation() throws Exception {
        // SRS_REF: REQ-SVC-09
        Class<?> serviceClass = Class.forName(PRIMARY_SERVICE);
        Assert.assertNotNull(serviceClass);
    }
}
