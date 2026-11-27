
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  post: {
    findUnique: vi.fn(),
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../config/prisma", () => ({
  prisma: prismaMock,
}));

import {
  createPost,
  listPublishedPosts,
  getPublishedPostBySlug,
  listMyPosts,
  updatePost,
  deletePost,
} from "./post.service";

describe("Post service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });


  describe("createPost", () => {
    it("should create a post with a URL-friendly slug", async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      const createdPost = {
        id: 1,
        title: "Olá, Mundo!",
        slug: "ola-mundo",
        content: "This is the content of my post.",
        published: false,
        authorId: 10,
      };

      prismaMock.post.create.mockResolvedValue(createdPost);

      const result = await createPost(10, {
        title: "Olá, Mundo!",
        content: "This is the content of my post.",
      });

      expect(prismaMock.post.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: "Olá, Mundo!",
            slug: "ola-mundo",
            authorId: 10,
            published: false,
          }),
        }),
      );

      expect(result).toEqual(createdPost);
    });

    it("should generate a different slug when the title already exists", async () => {
      prismaMock.post.findUnique
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce(null);

      prismaMock.post.create.mockResolvedValue({
        id: 2,
        title: "Olá, Mundo!",
        slug: "ola-mundo-2",
      });

      await createPost(10, {
        title: "Olá, Mundo!",
        content: "Another post with the same title.",
      });

      expect(prismaMock.post.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            slug: "ola-mundo-2",
          }),
        }),
      );
    });

    it("should retry with a new slug after a unique constraint collision", async () => {
      prismaMock.post.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce(null);

      const uniqueError = Object.assign(
        new Error("Unique constraint failed"),
        { code: "P2002" },
      );

      prismaMock.post.create
        .mockRejectedValueOnce(uniqueError)
        .mockResolvedValueOnce({
          id: 2,
          title: "My Post",
          slug: "my-post-2",
        });

      const result = await createPost(10, {
        title: "My Post",
        content: "This is the content of my post.",
      });

      expect(prismaMock.post.create).toHaveBeenCalledTimes(2);
      expect(result.slug).toBe("my-post-2");
    });

    it("should propagate errors unrelated to unique constraints", async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      const databaseError = new Error("Database unavailable");
      prismaMock.post.create.mockRejectedValue(databaseError);

      await expect(
        createPost(10, {
          title: "My Post",
          content: "This is the content of my post.",
        }),
      ).rejects.toThrow("Database unavailable");

      expect(prismaMock.post.create).toHaveBeenCalledTimes(1);
    });

    it("should stop retrying after reaching the maximum number of attempts", async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      const uniqueError = Object.assign(
        new Error("Unique constraint failed"),
        { code: "P2002" },
      );

      prismaMock.post.create.mockRejectedValue(uniqueError);

      await expect(
        createPost(10, {
          title: "My Post",
          content: "This is the content of my post.",
        }),
      ).rejects.toThrow(
        "Could not generate a unique post slug. Please try again.",
      );

      expect(prismaMock.post.create).toHaveBeenCalledTimes(5);
    });
  });


  describe("listPublishedPosts", () => {
    it("should return published posts with pagination metadata", async () => {
      const posts = [{ id: 1, title: "Published post" }];

      prismaMock.post.findMany.mockResolvedValue(posts);
      prismaMock.post.count.mockResolvedValue(21);

      const result = await listPublishedPosts({
        page: 2,
        limit: 10,
      });

      expect(prismaMock.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { published: true },
          skip: 10,
          take: 10,
        }),
      );

      expect(result.pagination).toEqual({
        page: 2,
        limit: 10,
        total: 21,
        totalPages: 3,
      });
    });
  });

  describe("getPublishedPostBySlug", () => {
    it("should throw an error when the post does not exist", async () => {
      prismaMock.post.findFirst.mockResolvedValue(null);

      await expect(
        getPublishedPostBySlug("missing-post"),
      ).rejects.toThrow("Post not found.");
    });
  });

  describe("listMyPosts", () => {
    it("should only return posts belonging to the authenticated author", async () => {
      prismaMock.post.findMany.mockResolvedValue([]);
      prismaMock.post.count.mockResolvedValue(0);

      await listMyPosts(10, {
        page: 1,
        limit: 10,
      });

      expect(prismaMock.post.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { authorId: 10 },
        }),
      );

      expect(prismaMock.post.count).toHaveBeenCalledWith({
        where: { authorId: 10 },
      });
    });
  });

  describe("updatePost", () => {
    it("should not update a post owned by another user", async () => {
      prismaMock.post.findFirst.mockResolvedValue(null);

      await expect(
        updatePost(1, 20, { title: "Updated title" }),
      ).rejects.toThrow("Post not found.");

      expect(prismaMock.post.update).not.toHaveBeenCalled();
    });

    it("should update the slug when the title changes", async () => {
      prismaMock.post.findFirst.mockResolvedValue({
        id: 1,
        title: "Old title",
      });

      prismaMock.post.findUnique.mockResolvedValue(null);

      prismaMock.post.update.mockResolvedValue({
        id: 1,
        title: "New title",
        slug: "new-title",
      });

      await updatePost(1, 10, {
        title: "New title",
      });

      expect(prismaMock.post.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            title: "New title",
            slug: "new-title",
          },
        }),
      );
    });
  });

  describe("deletePost", () => {
    it("should not delete a post owned by another user", async () => {
      prismaMock.post.findFirst.mockResolvedValue(null);

      await expect(
        deletePost(1, 20),
      ).rejects.toThrow("Post not found.");

      expect(prismaMock.post.delete).not.toHaveBeenCalled();
    });

    it("should delete a post owned by the authenticated user", async () => {
      prismaMock.post.findFirst.mockResolvedValue({ id: 1 });
      prismaMock.post.delete.mockResolvedValue({ id: 1 });

      await deletePost(1, 10);

      expect(prismaMock.post.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});
