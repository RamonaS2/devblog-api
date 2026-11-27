
import { describe, expect, it } from "vitest";
import {
  createPostSchema,
  updatePostSchema,
  postIdSchema,
  postSlugSchema,
  paginationSchema,
} from "./post.schema";

describe("Post schemas", () => {
  it("should validate a valid post", () => {
    const result = createPostSchema.safeParse({
      title: "My first post",
      content: "This is the content of my first post.",
    });

    expect(result.success).toBe(true);
  });

  it("should use false as default published value", () => {
    const result = createPostSchema.parse({
      title: "My first post",
      content: "This is the content of my first post.",
    });

    expect(result.published).toBe(false);
  });

  it("should reject a short title", () => {
    const result = createPostSchema.safeParse({
      title: "AB",
      content: "This is the content of my first post.",
    });

    expect(result.success).toBe(false);
  });

  it("should reject an empty update", () => {
    const result = updatePostSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("should accept a valid partial update", () => {
    const result = updatePostSchema.safeParse({
      published: true,
    });

    expect(result.success).toBe(true);
  });

  it("should validate a positive post ID", () => {
    expect(postIdSchema.safeParse({ id: "10" }).success).toBe(true);
    expect(postIdSchema.safeParse({ id: "-1" }).success).toBe(false);
  });

  it("should validate a slug", () => {
    expect(
      postSlugSchema.safeParse({ slug: "my-first-post" }).success,
    ).toBe(true);
  });

  it("should apply pagination defaults", () => {
    const result = paginationSchema.parse({});

    expect(result).toEqual({
      page: 1,
      limit: 10,
    });
  });

  it("should reject a limit greater than 100", () => {
    const result = paginationSchema.safeParse({
      page: 1,
      limit: 101,
    });

    expect(result.success).toBe(false);
  });
});
