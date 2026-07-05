import 'package:fpdart/fpdart.dart';
import '../error/failures.dart';

/// Base use case contract.
/// [Type] is the return type, [Params] is the input parameter type.
abstract class UseCase<Type, Params> {
  Future<Either<Failure, Type>> call(Params params);
}

/// For use cases that don't need parameters.
class NoParams {
  const NoParams();
}
