import request from "supertest";
import { expect, it, vi } from "vitest";
import app from "../app";

const probes = vi.hoisted(() => ({ lookup: vi.fn(), query: vi.fn() }));
vi.mock("node:dns/promises", () => ({ lookup: probes.lookup }));
vi.mock("../config/prisma", () => ({ prisma: { $queryRaw: probes.query } }));

it("verifica o banco sem consultar um gateway fixo", async () => {
  probes.lookup.mockRejectedValue(new Error("DNS"));
  const response = await request(app).get("/health").expect(200);
  expect(response.body.database).toBe("connected");
  expect(probes.query).toHaveBeenCalledOnce();
  expect(probes.lookup).not.toHaveBeenCalled();
});

it("não inclui detalhes do banco na resposta de indisponibilidade", async () => {
  probes.query.mockRejectedValueOnce(new Error("interno"));
  const response = await request(app).get("/health").expect(503);
  expect(response.body).toEqual({
    status: "error", database: "disconnected", message: "Database connection failed",
  });
});

it("responde 400 sem reproduzir o corpo JSON inválido", async () => {
  const response = await request(app).post("/api/auth/login")
    .type("json").send('{"incompleto":').expect(400);
  expect(response.body).toEqual({ status: "error", message: "Invalid JSON." });
});
