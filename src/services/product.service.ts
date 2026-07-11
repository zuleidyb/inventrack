import { Prisma } from "@prisma/client";
import { prisma } from "../config/db";
import { NotFoundError } from "../errors/AppError";
import { CreateProductInput, UpdateProductInput, ListProductsQuery } from "./product.schemas";

export async function listProducts(query: ListProductsQuery) {
  const { page, limit, categoryId, minPrice, maxPrice, search, sortBy, sortOrder } = query;

  const where: Prisma.ProductWhereInput = {
    ...(categoryId && { categoryId }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!product) {
    throw new NotFoundError("Product");
  }
  return product;
}

export async function createProduct(input: CreateProductInput) {
  return prisma.product.create({
    data: input,
    include: { category: { select: { id: true, name: true } } },
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  await getProduct(id);
  return prisma.product.update({
    where: { id },
    data: input,
    include: { category: { select: { id: true, name: true } } },
  });
}

export async function deleteProduct(id: string) {
  await getProduct(id);
  await prisma.product.delete({ where: { id } });
}