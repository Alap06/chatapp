import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class BCryptTest {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
        String rawPassword = "Password1!";
        String encodedPassword = encoder.encode(rawPassword);
        System.out.println("Valid hash for '" + rawPassword + "': " + encodedPassword);
        
        boolean matches = encoder.matches("Password1!", "$2a$10$wKxYyYV0uHj7gO5a8c/jOeD.6U.7VwKjA0XwB2.v3L8x1B7X6C5yq");
        System.out.println("Does dummy match? " + matches);
    }
}
