import { NextResponse } from "next/server";
import type { PoolClient } from "pg";
import type { UploadApiResponse } from "cloudinary";
import { db } from "@/lib/db";
import cloudinary from "@/lib/cloudinary";

const MAX_PHOTOS = 5;
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function uploadPhoto(
  file: File,
  folder: string
): Promise<UploadApiResponse> {
  return new Promise(async (resolve, reject) => {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());

      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [
            {
              width: 1600,
              height: 1600,
              crop: "limit",
              quality: 68,
              fetch_format: "webp",
            },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve(result);
          } else {
            reject(new Error("Cloudinary returned no upload result."));
          }
        }
      );

      stream.end(buffer);
    } catch (error) {
      reject(error);
    }
  });
}

export async function POST(request: Request) {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid form submission." },
      { status: 400 }
    );
  }

  const categoryValue = formData.get("categoryId");
  const latitudeValue = formData.get("latitude");
  const longitudeValue = formData.get("longitude");
  const descriptionValue = formData.get("description");

  const categoryId =
    typeof categoryValue === "string" ? Number(categoryValue) : NaN;

  const latitude =
    typeof latitudeValue === "string" ? Number(latitudeValue) : NaN;

  const longitude =
    typeof longitudeValue === "string" ? Number(longitudeValue) : NaN;

  const description =
    typeof descriptionValue === "string" ? descriptionValue.trim() : "";

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { success: false, message: "Invalid report category." },
      { status: 400 }
    );
  }

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid report location." },
      { status: 400 }
    );
  }

  if (description.length < 10 || description.length > 1500) {
    return NextResponse.json(
      {
        success: false,
        message: "Description must be between 10 and 1500 characters.",
      },
      { status: 400 }
    );
  }

  const photoEntries = formData.getAll("photos");

  if (photoEntries.length > MAX_PHOTOS) {
    return NextResponse.json(
      { success: false, message: "You can upload a maximum of 5 photos." },
      { status: 400 }
    );
  }

  const photos: File[] = [];

  for (const entry of photoEntries) {
    if (!(entry instanceof File) || entry.size === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid photo file." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(entry.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPEG, PNG and WebP images are accepted.",
        },
        { status: 400 }
      );
    }

    if (entry.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "Each photo must be 2 MB or smaller.",
        },
        { status: 400 }
      );
    }

    photos.push(entry);
  }

  let client: PoolClient | undefined;
  let transactionStarted = false;

  const uploadedPublicIds: string[] = [];

  try {
    client = await db.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const categoryResult = await client.query(
      `SELECT id
       FROM public.categories
       WHERE id = $1 AND is_active = true
       FOR SHARE`,
      [categoryId]
    );

    if (categoryResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { success: false, message: "Selected category is unavailable." },
        { status: 400 }
      );
    }

    const reportResult = await client.query(
      `INSERT INTO public.reports
         (category_id, latitude, longitude, description)
       VALUES ($1, $2, $3, $4)
       RETURNING id, reference_code, status, submitted_at`,
      [categoryId, latitude, longitude, description]
    );

    const report = reportResult.rows[0];

    for (const photo of photos) {
      const uploaded = await uploadPhoto(
        photo,
        `fixmycity/reports/${report.reference_code}`
      );

      uploadedPublicIds.push(uploaded.public_id);

      await client.query(
        `INSERT INTO public.report_photos
           (report_id, photo_type, cloudinary_public_id, secure_url,
            format, bytes, width, height)
         VALUES ($1, 'issue', $2, $3, $4, $5, $6, $7)`,
        [
          report.id,
          uploaded.public_id,
          uploaded.secure_url,
          uploaded.format,
          uploaded.bytes,
          uploaded.width,
          uploaded.height,
        ]
      );
    }

    await client.query(
      `INSERT INTO public.report_updates
         (report_id, new_status, message, is_public)
       VALUES (
         $1,
         'pending_verification',
         'Report submitted and awaiting verification.',
         true
       )`,
      [report.id]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json(
      {
        success: true,
        message: "Report submitted successfully.",
        report: {
          referenceCode: report.reference_code,
          status: report.status,
          submittedAt: report.submitted_at,
          photoCount: uploadedPublicIds.length,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (transactionStarted) {
      await client?.query("ROLLBACK").catch(() => {});
    }

    for (const publicId of uploadedPublicIds) {
      try {
        await cloudinary.uploader.destroy(publicId, {
          resource_type: "image",
        });
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError);
      }
    }

    console.error("Report submission error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit report." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
