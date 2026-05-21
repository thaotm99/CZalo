class RateLimiter {
  final int maxPerMinute;
  final _timestamps = <DateTime>[];

  RateLimiter({required this.maxPerMinute});

  bool tryAcquire() {
    final now = DateTime.now();
    final windowStart = now.subtract(const Duration(minutes: 1));
    _timestamps.removeWhere((t) => t.isBefore(windowStart));
    if (_timestamps.length >= maxPerMinute) return false;
    _timestamps.add(now);
    return true;
  }
}
