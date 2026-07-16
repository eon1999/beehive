import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// Mock next-auth v5 - completely mock without importing original
vi.mock("next-auth", () => {
  const NextAuth = vi.fn().mockReturnValue({
    handlers: { GET: vi.fn(), POST: vi.fn() },
    signIn: vi.fn(),
    signOut: vi.fn(),
    auth: vi.fn(),
  });
  return {
    default: NextAuth,
    NextAuth,
    signIn: vi.fn(),
    signOut: vi.fn(),
    useSession: () => ({ data: null, status: "unauthenticated" }),
    getServerSession: vi.fn(),
  };
});

// Mock @auth/prisma-adapter
vi.mock("@auth/prisma-adapter", () => ({
  PrismaAdapter: vi.fn(),
}));

// Mock next-auth/providers/credentials
vi.mock("next-auth/providers/credentials", () => ({
  default: vi.fn(),
}));

// Mock next-auth/providers/google
vi.mock("next-auth/providers/google", () => ({
  default: vi.fn(),
}));

// Mock Prisma
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn(), create: vi.fn() },
    organization: { findUnique: vi.fn(), create: vi.fn() },
    membership: { findUnique: vi.fn(), upsert: vi.fn(), findMany: vi.fn() },
    event: { create: vi.fn(), findMany: vi.fn(), findFirst: vi.fn() },
    rsvp: { upsert: vi.fn() },
    attendance: { upsert: vi.fn() },
    hoursLog: { create: vi.fn(), findMany: vi.fn(), aggregate: vi.fn(), update: vi.fn() },
    carpoolAssignment: { upsert: vi.fn(), delete: vi.fn(), findMany: vi.fn() },
  },
}));

// Mock bcrypt
vi.mock("bcryptjs", () => ({
  hash: vi.fn().mockResolvedValue("hashed"),
  compare: vi.fn().mockResolvedValue(true),
}));

// Suppress console.error in tests
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (args[0]?.includes?.("Warning: ReactDOM.render is no longer supported")) return;
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});