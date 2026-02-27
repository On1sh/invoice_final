import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name) return res.status(400).json({ error: "Name is required!" });
    if (!email) return res.status(400).json({ error: "Email is required!" });
    if (!password) return res.status(400).json({ error: "Password is required!" });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ error: "This email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashedPassword });

    res.status(201).json({ status: "success", message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email) return res.status(400).json({ error: "Email is required!" });
    if (!password) return res.status(400).json({ error: "Password is required!" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ error: "Email not registered!" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Email and password do not match!" });

    // ✅ Fixed: changed "token" to "accessToken" to match frontend
    const accessToken = jwt.sign(
      { user_id: user._id },
      process.env.JWT_SECRET as string,
      { expiresIn: "90d" }
    );

    res.status(200).json({ status: "success", accessToken });
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
};