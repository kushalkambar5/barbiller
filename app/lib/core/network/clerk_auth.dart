import '../data/api_client.dart';
import '../service_locator.dart';

class ClerkAuth {
  static String? _token;

  /// Get the current active Clerk token.
  static String? get token => _token;

  /// Check if the user is authenticated.
  static bool get isAuthenticated => _token != null;

  /// Set the active token and inject it into the ApiClient.
  static void setToken(String token) {
    _token = token;
    try {
      sl<ApiClient>().setAuthToken(token);
    } catch (_) {
      // Locator might not be initialized yet in tests
    }
  }

  /// Clear the token (e.g., on logout).
  static void logout() {
    _token = null;
    try {
      sl<ApiClient>().clearAuthToken();
    } catch (_) {}
  }
}
