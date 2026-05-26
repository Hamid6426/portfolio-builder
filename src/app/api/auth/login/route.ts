import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import * as jwt from "jsonwebtoken";
import { db } from "@/db";
import { authTokensTable, usersTable } from "@/db/schema";
import { ApiResponse } from "@/dtos/global-response.dto";
import { loginRequestSchema } from "@/dtos/req/auth-requests.dto";
import { LoginResponse } from "@/dtos/res/auth-responses.dto";

type InsertedTokenType = {
  id: number;
  userId: number;
  token: string;
  expiresAt: Date;
};

export async function POST(req: Request): Promise<NextResponse<ApiResponse>> {
  try {
    const body = await req.json();
    const validation = loginRequestSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || "Validation failed";
      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          statusCode: 400,
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    const [user] = await db
      .select({ id: usersTable.id, passwordHash: usersTable.passwordHash })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid credentials",
          statusCode: 401,
        },
        { status: 401 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid credentials",
          statusCode: 401,
        },
        { status: 401 }
      );
    }

    const verifyPassword = await bcrypt.compare(password, user.passwordHash);

    if (!verifyPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid credentials",
          statusCode: 401,
        },
        { status: 401 }
      );
    }

    const refreshToken = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db
      .insert(authTokensTable)
      .values({
        userId: user.id,
        token: refreshToken,
        expiresAt,
      } as InsertedTokenType)
      .returning();

    // access token
    const accessToken = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
      expiresIn: "15m",
    });

    const authResponse: LoginResponse = {
      message: "Login successful",
      email,
      accessToken,
      refreshToken,
    };

    return NextResponse.json(
      {
        success: true,
        data: authResponse,
        statusCode: 200,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        success: false,
        error: "Internal error",
        statusCode: 500,
      },
      { status: 500 }
    );
  }
}
