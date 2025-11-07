import { describe, it, expect, beforeEach } from "vitest";
import {
  checkRateLimit,
  getClientIdentifier,
  DEFAULT_RATE_LIMIT,
  STRICT_RATE_LIMIT,
} from "../rate-limit";

describe("Rate Limiting", () => {
  describe("checkRateLimit", () => {
    it("should allow first request", () => {
      const result = checkRateLimit("test-ip-1", DEFAULT_RATE_LIMIT);
      expect(result.success).toBe(true);
      expect(result.remaining).toBe(9); // 10 - 1
      expect(result.limit).toBe(10);
    });

    it("should decrement remaining count", () => {
      const identifier = "test-ip-2";

      const result1 = checkRateLimit(identifier, DEFAULT_RATE_LIMIT);
      expect(result1.remaining).toBe(9);

      const result2 = checkRateLimit(identifier, DEFAULT_RATE_LIMIT);
      expect(result2.remaining).toBe(8);

      const result3 = checkRateLimit(identifier, DEFAULT_RATE_LIMIT);
      expect(result3.remaining).toBe(7);
    });

    it("should block when limit exceeded", () => {
      const identifier = "test-ip-3";
      const config = { maxRequests: 3, windowMs: 60000 };

      // Make 3 requests (should all succeed)
      for (let i = 0; i < 3; i++) {
        const result = checkRateLimit(identifier, config);
        expect(result.success).toBe(true);
      }

      // 4th request should fail
      const blocked = checkRateLimit(identifier, config);
      expect(blocked.success).toBe(false);
      expect(blocked.remaining).toBe(0);
    });

    it("should reset after window expires", async () => {
      const identifier = "test-ip-4";
      const config = { maxRequests: 2, windowMs: 100 }; // 100ms window

      // Use up the limit
      checkRateLimit(identifier, config);
      checkRateLimit(identifier, config);

      // Should be blocked
      const blocked = checkRateLimit(identifier, config);
      expect(blocked.success).toBe(false);

      // Wait for window to expire
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Should work again
      const renewed = checkRateLimit(identifier, config);
      expect(renewed.success).toBe(true);
      expect(renewed.remaining).toBe(1);
    });

    it("should handle different identifiers independently", () => {
      const config = { maxRequests: 2, windowMs: 60000 };

      const result1 = checkRateLimit("ip-1", config);
      const result2 = checkRateLimit("ip-2", config);

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
      expect(result1.remaining).toBe(1);
      expect(result2.remaining).toBe(1);
    });

    it("should use strict rate limit correctly", () => {
      const identifier = "test-ip-5";

      // STRICT_RATE_LIMIT allows 3 requests per minute
      expect(STRICT_RATE_LIMIT.maxRequests).toBe(3);

      const r1 = checkRateLimit(identifier, STRICT_RATE_LIMIT);
      const r2 = checkRateLimit(identifier, STRICT_RATE_LIMIT);
      const r3 = checkRateLimit(identifier, STRICT_RATE_LIMIT);

      expect(r1.success).toBe(true);
      expect(r2.success).toBe(true);
      expect(r3.success).toBe(true);

      // 4th should fail
      const r4 = checkRateLimit(identifier, STRICT_RATE_LIMIT);
      expect(r4.success).toBe(false);
    });
  });

  describe("getClientIdentifier", () => {
    it("should extract IP from x-forwarded-for", () => {
      const req = new Request("http://example.com", {
        headers: { "x-forwarded-for": "192.168.1.1, 10.0.0.1" },
      });
      const ip = getClientIdentifier(req);
      expect(ip).toBe("192.168.1.1");
    });

    it("should extract IP from x-real-ip", () => {
      const req = new Request("http://example.com", {
        headers: { "x-real-ip": "192.168.1.2" },
      });
      const ip = getClientIdentifier(req);
      expect(ip).toBe("192.168.1.2");
    });

    it("should prefer x-vercel-forwarded-for", () => {
      const req = new Request("http://example.com", {
        headers: {
          "x-vercel-forwarded-for": "192.168.1.3",
          "x-forwarded-for": "192.168.1.4",
          "x-real-ip": "192.168.1.5",
        },
      });
      const ip = getClientIdentifier(req);
      expect(ip).toBe("192.168.1.3");
    });

    it("should return 'unknown' if no IP headers present", () => {
      const req = new Request("http://example.com");
      const ip = getClientIdentifier(req);
      expect(ip).toBe("unknown");
    });
  });

  describe("Rate limit configurations", () => {
    it("should have sensible default rate limit", () => {
      expect(DEFAULT_RATE_LIMIT.maxRequests).toBe(10);
      expect(DEFAULT_RATE_LIMIT.windowMs).toBe(60000); // 1 minute
    });

    it("should have strict rate limit", () => {
      expect(STRICT_RATE_LIMIT.maxRequests).toBe(3);
      expect(STRICT_RATE_LIMIT.windowMs).toBe(60000); // 1 minute
    });
  });
});
