export function isSupabaseUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const errorName = 'name' in error && typeof error.name === 'string' ? error.name : '';
  const errorMessage =
    'message' in error && typeof error.message === 'string' ? error.message : '';
  const errorCode = 'code' in error && typeof error.code === 'string' ? error.code : '';
  const cause =
    'cause' in error && error.cause && typeof error.cause === 'object' ? error.cause : null;
  const causeCode =
    cause && 'code' in cause && typeof cause.code === 'string' ? cause.code : '';
  const causeMessage =
    cause && 'message' in cause && typeof cause.message === 'string'
      ? cause.message
      : '';

  return (
    errorName === 'AuthRetryableFetchError' ||
    errorMessage.toLowerCase().includes('fetch failed') ||
    causeMessage.toLowerCase().includes('fetch failed') ||
    errorCode === 'ENOTFOUND' ||
    causeCode === 'ENOTFOUND'
  );
}

export function isSupabaseMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const errorCode = 'code' in error && typeof error.code === 'string' ? error.code : '';
  const errorMessage =
    'message' in error && typeof error.message === 'string' ? error.message : '';

  return (
    errorCode === 'PGRST205' ||
    errorMessage.toLowerCase().includes('could not find the table') ||
    errorMessage.toLowerCase().includes('schema cache')
  );
}
