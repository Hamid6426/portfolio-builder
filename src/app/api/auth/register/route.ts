import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { ApiResponse } from "@/dtos/global-response.dto";
import { registerRequestSchema } from "@/dtos/req/auth-requests.dto";

type InsertUserType = {
  id: number;
  fullName: string | null;
  email: string;
  passwordHash: string;
};

export async function POST(req: Request): Promise<NextResponse<ApiResponse>> {
  try {
    const body = await req.json();
    const validation = registerRequestSchema.safeParse(body);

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

    const { email, password, fullName } = validation.data;

    // check existing user
    const [existing] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "User already exists",
          statusCode: 409,
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await db
      .insert(usersTable)
      .values({
        fullName,
        email,
        passwordHash,
      } as InsertUserType)
      .returning();

    return NextResponse.json(
      {
        success: true,
        data: { message: "User registered successfully", email },
        statusCode: 201,
      },
      { status: 201 }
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
