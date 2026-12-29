const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

/**
 * Uploads an image file to imgBB and returns the hosted display URL.
 */
export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!IMGBB_API_KEY) {
    throw new Error(
      "Image upload is not configured. Please set NEXT_PUBLIC_IMGBB_API_KEY in frontend/.env.local"
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(IMGBB_API_KEY)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = (await response.json()) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
    error?: { message?: string };
  };

  if (!response.ok || !data.success) {
    throw new Error(data.error?.message || "Failed to upload avatar to imgBB");
  }

  const hostedUrl = data.data?.display_url || data.data?.url;
  if (!hostedUrl) {
    throw new Error("imgBB did not return an image URL");
  }

  return hostedUrl;
}
