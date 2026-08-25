export const SESSION_REFRESH_INTERVAL_MS = 15000;

export const shouldRefreshSession = (lastCheckedAt, now = Date.now()) => {
  if (!lastCheckedAt) {
    return true;
  }

  return now - lastCheckedAt >= SESSION_REFRESH_INTERVAL_MS;
};
