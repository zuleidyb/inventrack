import { prisma } from "../config/db";
import { NotFoundError, ConflictError } from "../errors/AppError";
import { CreateCategoryInput, UpdateCategoryInput } from "./category.schemas";

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getCategory(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new NotFoundError("Category");
  }
  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  const existing = await prisma.category.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new ConflictError("A category with this name already exists");
  }
  return prisma.category.create({ data: input });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategory(id); // throws NotFoundError if it doesn't exist
  return prisma.category.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string) {
  await getCategory(id);
  await prisma.category.delete({ where: { id } });
}