import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string; // Optional type for subdirectory

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPEG, PNG, WEBP, and GIF are allowed." },
        { status: 400 }
      );
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size too large. Maximum size is 5MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine subdirectory based on type
    let subDir = "";
    if (type === "products") {
      subDir = "products";
    } else if (type === "categories") {
      subDir = "categories";
    }

    // Create uploads directory structure if it doesn't exist
    const uploadsDir = subDir 
      ? join(process.cwd(), "public/uploads", subDir)
      : join(process.cwd(), "public/uploads");
    
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Create a unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const filename = `${uniqueSuffix}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = join(uploadsDir, filename);

    // Save the file
    await writeFile(filePath, buffer);

    // Return the public URL - always use the standard /uploads path
    const publicUrl = subDir 
      ? `/uploads/${subDir}/${filename}`
      : `/uploads/${filename}`;
    
    console.log(`✓ File uploaded successfully: ${publicUrl}`);
    
    return NextResponse.json({ 
      url: publicUrl,
      message: "File uploaded successfully",
      // Also provide the API route URL for production use
      apiUrl: subDir 
        ? `/api/files/${subDir}/${filename}`
        : `/api/files/${filename}`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
} 