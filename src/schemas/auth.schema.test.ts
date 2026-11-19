
import { describe, expect, it } from "vitest";
import { registerSchema, loginSchema } from "./auth.schema";

describe("registerSchema", () => {
  it("should accept valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Usuário Teste",
      email: "teste@devblog.com",
      password: "SenhaSegura123",
    });

    expect(result.success).toBe(true);
  });

  it("should normalize email to lowercase", () => {
    const result = registerSchema.safeParse({
      name: "Usuário Teste",
      email: "TESTE@DEVBLOG.COM",
      password: "SenhaSegura123",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.email).toBe("teste@devblog.com");
    }
  });

  it("should reject invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Usuário Teste",
      email: "email-invalido",
      password: "SenhaSegura123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject passwords shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Usuário Teste",
      email: "teste@devblog.com",
      password: "1234567",
    });

    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("should accept valid login data", () => {
    const result = loginSchema.safeParse({
      email: "teste@devblog.com",
      password: "SenhaSegura123",
    });

    expect(result.success).toBe(true);
  });

  it("should reject empty passwords", () => {
    const result = loginSchema.safeParse({
      email: "teste@devblog.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });
});
