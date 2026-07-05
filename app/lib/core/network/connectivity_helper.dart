import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';

class ConnectivityHelper {
  static final Connectivity _connectivity = Connectivity();
  static final StreamController<bool> _controller = StreamController<bool>.broadcast();

  static Stream<bool> get onConnectionChanged => _controller.stream;

  /// Check if device is currently online.
  static Future<bool> get isOnline async {
    try {
      final result = await _connectivity.checkConnectivity();
      return _isOnlineResult(result);
    } catch (_) {
      return false;
    }
  }

  /// Initialise connectivity monitoring stream listener.
  static void init() {
    _connectivity.onConnectivityChanged.listen((results) {
      // connectivity_plus v6 emits List<ConnectivityResult>
      final online = _isOnlineResult(results);
      _controller.add(online);
    });
  }

  static bool _isOnlineResult(dynamic result) {
    if (result is List<ConnectivityResult>) {
      return result.any((r) => r != ConnectivityResult.none);
    }
    if (result is ConnectivityResult) {
      return result != ConnectivityResult.none;
    }
    return false;
  }
}
