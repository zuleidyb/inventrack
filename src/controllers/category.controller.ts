import { Request, Response } from "express";
import * as categoryService from "../services/category.service";

export async function listCategoriesHandler(req: Request, res: Response) {
  const categories = await categoryService.listCategories();
  res.status(200).json({ categories });
}

export async function getCategoryHandler(req: Request, res: Response) {
  const category = await categoryService.getCategory(req.params.id);
  res.status(200).json({ category });
}

export async function createCategoryHandler(req: Request, res: Response) {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ category });
}

export async function updateCategoryHandler(req: Request, res: Response) {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  res.status(200).json({ category });
}

export async function deleteCategoryHandler(req: Request, res: Response) {
  await categoryService.deleteCategory(req.params.id);
  res.status(204).end();
}