import "dotenv/config";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

test.describe("Beehive App", () => {
  test("home page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("sign in page loads", async ({ page }) => {
    await page.goto("/signin");
    await expect(page.locator("h1")).toContainText("Sign in");
  });

  test("sign up page loads", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.locator("h1")).toContainText("Create your Beehive account");
  });
});

// Covers the actual auth + Prisma path: registerUser() -> signIn() ->
// redirect to /onboarding -> prisma.membership.findMany(). The bug that
// broke this page in production was invisible to the rest of the suite
// because nothing here ever logged in or touched the database.
test.describe("Authenticated onboarding flow", () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
  const createdEmails: string[] = [];

  function uniqueEmail() {
    return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  }

  test.afterEach(async () => {
    while (createdEmails.length) {
      const email = createdEmails.pop()!;
      const user = await prisma.user.findUnique({
        where: { email },
        include: { memberships: true },
      });
      if (!user) continue;

      const orgIds = user.memberships.map((m) => m.organizationId);
      await prisma.user.delete({ where: { id: user.id } }); // cascades memberships
      if (orgIds.length > 0) {
        await prisma.organization.deleteMany({ where: { id: { in: orgIds } } });
      }
    }
  });

  test.afterAll(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

  test("sign up reaches onboarding and can create a club", async ({ page }) => {
    const email = uniqueEmail();
    createdEmails.push(email);

    await page.goto("/signup");
    await page.getByPlaceholder("Full name").fill("E2E Test User");
    await page.getByPlaceholder("Email").fill(email);
    await page.getByPlaceholder("Password (min 8 characters)").fill("password123");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL("/onboarding");
    await expect(page.locator("h1")).toContainText("Welcome to Beehive");

    await page.getByPlaceholder("Club name").fill("E2E Test Club");
    await page.getByRole("button", { name: "Create club" }).click();

    await expect(page).toHaveURL(/\/dashboard\/.+/);
  });
});