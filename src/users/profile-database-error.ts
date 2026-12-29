export function isProfileUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const databaseError = error as {
    code?: unknown;
    constraint?: unknown;
    cause?: unknown;
  };

  if (
    databaseError.code === '23505' &&
    databaseError.constraint === 'profile_userId_key'
  ) {
    return true;
  }

  // Drizzle wraps PostgreSQL driver errors, so inspect the original cause too.
  return (
    databaseError.cause !== undefined &&
    databaseError.cause !== error &&
    isProfileUniqueViolation(databaseError.cause)
  );
}
