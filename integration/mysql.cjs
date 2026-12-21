const request = require("supertest");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const jwt = require("jsonwebtoken");

// Executar apenas na rede isolada, sem .env e com banco descartável.
const url = new URL(process.env.DATABASE_URL);
assert.equal(url.host, "127.0.0.1:3306");
assert.equal(url.pathname, "/synthetic");
assert.equal(url.protocol, "mysql:");
assert.equal(url.search, "");
assert.equal(process.env.NODE_ENV, "test");
process.env.JWT_SECRET = randomBytes(32).toString("hex");
const api = request(require("../dist/src/app").default);
const { prisma } = require("../dist/src/config/prisma");

async function check() {
  await api.get("/health").expect(200);
  const credentials = () => ({
    name: "Teste local",
    email: `${randomBytes(8).toString("hex")}@example.invalid`,
    password: randomBytes(18).toString("hex"),
  });
  const register = data => api.post("/api/auth/register").send(data).expect(201);
  const data = credentials();
  const first = (await register(data)).body;
  const other = (await register(credentials())).body;
  const login = (await api.post("/api/auth/login").send(data).expect(200)).body;
  const owner = `Bearer ${login.token}`;
  const stranger = `Bearer ${other.token}`;
  const me = (await api.get("/api/users/me").set("Authorization", owner).expect(200)).body;
  for (const result of [first, login, me]) {
    assert.deepEqual(Object.keys(result.user).sort(), ["createdAt", "email", "id", "name"]);
    assert.equal(result.user.id, first.user.id);
  }
  assert.ok(!("token" in me));
  const invalid = (await api.post("/api/auth/login").send({ ...data, password: "x" }).expect(401)).body;
  assert.deepEqual(Object.keys(invalid).sort(), ["message", "status"]);
  await api.get("/api/users/me").expect(401);
  const expired = jwt.sign({ sub: String(first.user.id) }, process.env.JWT_SECRET, { expiresIn: -1 });
  await api.get("/api/users/me").set("Authorization", `Bearer ${expired}`).expect(401);
  console.log("OK: prontidão, cadastro, login, perfil e recusas de autenticação");
  const post = (await api.post("/api/posts").set("Authorization", owner)
    .send({ title: "Mine", content: "Texto sintético", authorId: other.user.id }).expect(201)).body.post;
  assert.equal(post.authorId, first.user.id);
  const path = `/api/posts/${post.id}`;
  await api.patch(path).set("Authorization", stranger).send({ published: true }).expect(404);
  await api.delete(path).set("Authorization", stranger).expect(404);
  const mine = (await api.get("/api/posts/mine").set("Authorization", stranger).expect(200)).body;
  assert.equal(mine.pagination.total, 0);
  assert.equal((await api.get("/api/posts").expect(200)).body.pagination.total, 0);
  console.log("OK: isolamento entre autores e rascunhos");
  const publicPath = `/api/posts/${post.slug}`;
  await api.get(publicPath).expect(404);
  await api.patch(path).set("Authorization", owner).send({ published: true }).expect(200);
  assert.equal((await api.get(publicPath).expect(200)).body.post.id, post.id);
  await api.delete(path).set("Authorization", owner).expect(204);
  await api.get(publicPath).expect(404);
  console.log("OK: publicação, leitura por slug e exclusão");
}

check().catch(error => {
  console.error("Falha na integração:", error.message.match(/expected \d+ .*got \d+/)?.[0] ?? error.name);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
