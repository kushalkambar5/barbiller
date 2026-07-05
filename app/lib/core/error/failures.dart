// Base class for all failures in the domain layer.
// Uses fpdart's Either pattern: Left(Failure) | Right(Success).
import 'package:equatable/equatable.dart';

abstract class Failure extends Equatable {
  final String message;
  final int? statusCode;

  const Failure({required this.message, this.statusCode});

  @override
  List<Object?> get props => [message, statusCode];
}

/// Server-side failure (API errors).
class ServerFailure extends Failure {
  const ServerFailure({required super.message, super.statusCode});
}

/// Local database failure (Hive read/write errors).
class CacheFailure extends Failure {
  const CacheFailure({required super.message});
}

/// Network connectivity failure.
class NetworkFailure extends Failure {
  const NetworkFailure({super.message = 'No internet connection'});
}

/// Authentication failure.
class AuthFailure extends Failure {
  const AuthFailure({required super.message});
}

/// Validation failure.
class ValidationFailure extends Failure {
  const ValidationFailure({required super.message});
}

/// Not found failure (product not in any DB).
class NotFoundFailure extends Failure {
  const NotFoundFailure({required super.message});
}
