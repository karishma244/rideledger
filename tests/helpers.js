import { expect } from "@playwright/test";
export async function registerSession(request) {
  const email = `review-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  const password = "ReviewLocal123!";
  const response = await request.post("/api/auth/register", {
    data: { name: "Review User", email, password },
  });
  expect(response.status()).toBe(201);
  return { email, password };
}
