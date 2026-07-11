import { Request, Response } from "express";
import * as productService from "../services/product.service";
import { ListProductsQuery } from "../services/product.schemas";

export async function listProductsHandler(req: Request, res: Response) {
  // req.query was already validated + coerced by the validateQuery middleware
  const result = await productService.listProducts((req as any).validatedQuery as ListProductsQuery);
  res.status(200).json(result);
}

export async function getProductHandler(req: Request, res: Response) {
  const product = await productService.getProduct(req.params.id);
  res.status(200).json({ product });
}

export async function createProductHandler(req: Request, res: Response) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ product });
}

export async function updateProductHandler(req: Request, res: Response) {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json({ product });
}

export async function deleteProductHandler(req: Request, res: Response) {
  await productService.deleteProduct(req.params.id);
  res.status(204).end();
}