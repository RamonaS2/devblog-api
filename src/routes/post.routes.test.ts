
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error";

const postServiceMock = vi.hoisted(() => ({
  createPost: vi.fn(),
  listPublishedPosts: vi.fn(),
  getPublishedPostBySlug: vi.fn(),
  listMyPosts: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));

vi.mock("../services/post.service", () => postServiceMock);

import app from "../app";

const JWT_TEST_SECRET = "integration-test-secret-not-for-production";
const originalJwtSecret = process.env.JWT_SECRET;

describe("Post routes integration", () => {
  let token: string;

  beforeAll(() => {
    process.env.JWT_SECRET = JWT_TEST_SECRET;

    token = jwt.sign(
      { sub: "10" },
      JWT_TEST_SECRET,
      { expiresIn: "1h" },
    );
  });

  afterAll(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
});

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/posts", () => {
    it("should return published posts without authentication", async () => {
      postServiceMock.listPublishedPosts.mockResolvedValue({
        posts: [{ id: 1, title: "Public post" }],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      });

      const response = await request(app)
        .get("/api/posts");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("success");
      expect(response.body.posts).toHaveLength(1);
    });
  });

  describe("GET /api/posts/:slug", () => {
  it("should return a published post by slug", async () => {
    postServiceMock.getPublishedPostBySlug.mockResolvedValue({
      id: 1,
      title: "Public post",
      slug: "public-post",
      content: "This is a published post.",
      published: true,
      authorId: 10,
    });

    const response = await request(app)
      .get("/api/posts/public-post");

    expect(response.status).toBe(200);
    expect(postServiceMock.getPublishedPostBySlug)
      .toHaveBeenCalledWith("public-post");
  });
});

  describe("GET /api/posts/mine", () => {
    it("should reject requests without an authentication token", async () => {
      const response = await request(app)
        .get("/api/posts/mine");

      expect(response.status).toBe(401);
      expect(response.body.status).toBe("error");
      expect(postServiceMock.listMyPosts).not.toHaveBeenCalled();
    });

    it("should reject requests with an invalid token", async () => {
      const response = await request(app)
        .get("/api/posts/mine")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(response.body.status).toBe("error");
      expect(postServiceMock.listMyPosts).not.toHaveBeenCalled();
    });

    it("should return the authenticated user's posts", async () => {
      postServiceMock.listMyPosts.mockResolvedValue({
        posts: [{ id: 1, title: "My draft", published: false }],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      });

      const response = await request(app)
        .get("/api/posts/mine")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.posts).toHaveLength(1);
      expect(postServiceMock.listMyPosts).toHaveBeenCalledWith(
        10,
        { page: 1, limit: 10 },
      );
    });
  });

  describe("POST /api/posts", () => {
    it("should reject requests without authentication", async () => {
      const response = await request(app)
        .post("/api/posts")
        .send({
          title: "A valid post",
          content: "This is a valid post content.",
        });

      expect(response.status).toBe(401);
      expect(postServiceMock.createPost).not.toHaveBeenCalled();
    });

    it("should reject invalid post data", async () => {
      const response = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "AB",
          content: "Short",
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
      expect(postServiceMock.createPost).not.toHaveBeenCalled();
    });

    it("should create a post when authenticated", async () => {
      postServiceMock.createPost.mockResolvedValue({
        id: 1,
        title: "A valid post",
        slug: "a-valid-post",
        content: "This is a valid post content.",
        published: false,
        authorId: 10,
      });

      const response = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          title: "A valid post",
          content: "This is a valid post content.",
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe("success");
      expect(response.body.post.slug).toBe("a-valid-post");
      expect(postServiceMock.createPost).toHaveBeenCalledWith(
        10,
        {
          title: "A valid post",
          content: "This is a valid post content.",
          published: false,
        },
      );
    });
  });

  describe("PATCH /api/posts/:id", () => {
    it("should return 404 when the post does not belong to the user", async () => {
      postServiceMock.updatePost.mockRejectedValue(
        new AppError("Post not found.", 404),
      );

      const response = await request(app)
        .patch("/api/posts/1")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Updated title" });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Post not found.");
    });

    it("should update a post when authenticated", async () => {
  postServiceMock.updatePost.mockResolvedValue({
    id: 1,
    title: "Updated title",
    slug: "updated-title",
    content: "This is the original post content.",
    published: false,
    authorId: 10,
  });

  const response = await request(app)
    .patch("/api/posts/1")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Updated title",
    });

  expect(response.status).toBe(200);
  expect(postServiceMock.updatePost).toHaveBeenCalledWith(
    1,
    10,
    { title: "Updated title" },
  );
});

  });

  describe("DELETE /api/posts/:id", () => {
    it("should reject deletion without authentication", async () => {
  const response = await request(app)
    .delete("/api/posts/1");

  expect(response.status).toBe(401);
  expect(response.body.status).toBe("error");
  expect(postServiceMock.deletePost).not.toHaveBeenCalled();
});

    it("should delete a post and return 204", async () => {
      postServiceMock.deletePost.mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/posts/1")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(204);
      expect(postServiceMock.deletePost).toHaveBeenCalledWith(1, 10);
    });
  });
});
