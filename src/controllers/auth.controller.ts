import { Request, Response } from "express";
import * as authService from "../services/auth.service";

export async function registerHandler(req: Request, res: Response) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function loginHandler(req: Request, res: Response) {
  const result = await authService.login(req.body);
  res.status(200).json(result);
}

export async function meHandler(req: Request, res: Response) {
  res.status(200).json({ user: req.user });
}