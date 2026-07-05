import 'package:dio/dio.dart';
import '../network/clerk_auth.dart';

class ApiClient {
  static const String _baseUrl = 'http://localhost:3000/api';

  late final Dio dio;

  ApiClient() {
    dio = Dio(
      BaseOptions(
        baseUrl: _baseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 15),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = ClerkAuth.token;
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) {
          // Global error handling
          handler.next(error);
        },
      ),
    );
  }

  /// Update the base URL (e.g., from environment config).
  void setBaseUrl(String url) {
    dio.options.baseUrl = url;
  }

  /// Set the auth token for all subsequent requests.
  void setAuthToken(String token) {
    dio.options.headers['Authorization'] = 'Bearer $token';
  }

  /// Clear the auth token (on logout).
  void clearAuthToken() {
    dio.options.headers.remove('Authorization');
  }
}
