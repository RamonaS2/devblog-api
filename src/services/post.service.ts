
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";

interface CreatePostData {
  title: string;
  content: string;
  published?: boolean;
}

interface UpdatePostData {
  title?: string | undefined;
  content?: string | undefined;
  published?: boolean | undefined;
}

interface PaginationParams {
  page: number;
  limit: number;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function generateUniqueSlug(title: string): Promise<string> {
  const normalized = slugify(title) || "post";
  // GET /api/posts/mine é reservado à listagem do autor.
  const baseSlug = normalized === "mine" ? "mine-post" : normalized;
  let slug = baseSlug;
  let suffix = 2;

  while (
    await prisma.post.findUnique({
      where: { slug },
      select: { id: true },
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}


function isUniqueConstraintError(
  error: unknown,
): error is { code: "P2002" } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}




export async function createPost(
  authorId: number,
  data: CreatePostData,
) {
  const maxAttempts = 5;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const slug = await generateUniqueSlug(data.title);

    try {
      return await prisma.post.create({
        data: {
          title: data.title,
          slug,
          content: data.content,
          published: data.published ?? false,
          authorId,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          content: true,
          published: true,
          authorId: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }

      if (attempt === maxAttempts) {
        throw new AppError(
          "Could not generate a unique post slug. Please try again.",
          409,
        );
      }
    }
  }

  throw new AppError("Could not create post.", 409);
}



export async function listPublishedPosts({
  page,
  limit,
}: PaginationParams) {
  const where = { published: true };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
      select: {
        id: true,
        title: true,
        slug: true,
        published: true,
        createdAt: true,
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPublishedPostBySlug(slug: string) {
  const post = await prisma.post.findFirst({
    where: {
      slug,
      published: true,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      content: true,
      published: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: {
          id: true,
          name: true,
        },
      },
      categories: {
        select: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  if (!post) {
    throw new AppError("Post not found.", 404);
  }

  return post;
}

export async function listMyPosts(
  authorId: number,
  { page, limit }: PaginationParams,
) {
  const where = { authorId };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}


export async function updatePost(
  postId: number,
  authorId: number,
  data: UpdatePostData,
) {
  const existingPost = await prisma.post.findFirst({
    where: {
      id: postId,
      authorId,
    },
    select: {
      id: true,
      title: true,
    },
  });

  if (!existingPost) {
    throw new AppError("Post not found.", 404);
  }

  const updateData: {
    title?: string;
    content?: string;
    published?: boolean;
    slug?: string;
  } = {};

  if (data.title !== undefined) {
    updateData.title = data.title;

    if (data.title !== existingPost.title) {
      updateData.slug = await generateUniqueSlug(data.title);
    }
  }

  if (data.content !== undefined) {
    updateData.content = data.content;
  }

  if (data.published !== undefined) {
    updateData.published = data.published;
  }

  return prisma.post.update({
    where: { id: postId },
    data: updateData,
    select: {
      id: true,
      title: true,
      slug: true,
      content: true,
      published: true,
      authorId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}


export async function deletePost(
  postId: number,
  authorId: number,
) {
  const existingPost = await prisma.post.findFirst({
    where: {
      id: postId,
      authorId,
    },
    select: {
      id: true,
    },
  });

  if (!existingPost) {
    throw new AppError("Post not found.", 404);
  }

  await prisma.post.delete({
    where: { id: postId },
  });
}
