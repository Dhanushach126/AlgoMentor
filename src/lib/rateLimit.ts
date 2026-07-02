import { db } from "@/lib/db";

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
}

/**
 * Checks if the user is within the daily rate limit for a specific endpoint.
 * If the rate limit has not been exceeded, it logs the request and returns true.
 * 
 * @param userId The ID of the authenticated user.
 * @param endpoint The API endpoint path.
 * @param limit The maximum number of allowed requests per calendar day (default: 20).
 */
export async function checkRateLimit(
  userId: string,
  endpoint: string,
  limit: number = 20
): Promise<RateLimitResult> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  // Count the requests made by this user to this endpoint today
  const count = await db.rateLimit.count({
    where: {
      userId,
      endpoint,
      createdAt: {
        gte: startOfToday,
      },
    },
  });

  if (count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
    };
  }

  // Log the current request
  await db.rateLimit.create({
    data: {
      userId,
      endpoint,
    },
  });

  return {
    allowed: true,
    limit,
    remaining: limit - count - 1,
  };
}
