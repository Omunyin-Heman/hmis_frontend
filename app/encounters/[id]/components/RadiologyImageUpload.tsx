"use client";

import { useRef, useState } from "react";

import { uploadRadiologyImages } from "@/app/lib/api";

interface Props {
  orderId: number;
  onUploaded?: () => void | Promise<void>;
}

function isSupportedImage(file: File): boolean {
  const extension = file.name.split(".").pop()?.toLowerCase();

  return (
    ["image/jpeg", "image/png"].includes(file.type) ||
    ["jpg", "jpeg", "png"].includes(extension ?? "")
  );
}

export default function RadiologyImageUpload({
  orderId,
  onUploaded,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return;

    const selected = Array.from(fileList);
    const validFiles = selected.filter(isSupportedImage);
    const rejectedCount = selected.length - validFiles.length;

    setFiles(validFiles);
    setSuccess("");

    setError(
      rejectedCount > 0
        ? `${rejectedCount} unsupported file(s) rejected. Only JPEG and PNG images are accepted.`
        : ""
    );
  }

  async function upload() {
    if (files.length === 0) {
      setError("Please select at least one JPEG or PNG image.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const failedFiles: File[] = [];
    let uploadedCount = 0;

    for (const file of files) {
      const formData = new FormData();

      formData.append("order", String(orderId));
      formData.append("description", description);
      formData.append("image", file);

      try {
        await uploadRadiologyImages(formData);
        uploadedCount += 1;
      } catch (uploadError) {
        console.error(`Failed to upload ${file.name}:`, uploadError);
        failedFiles.push(file);
      }
    }

    setFiles(failedFiles);

    if (uploadedCount > 0) {
      setDescription("");
      setSuccess(
        `${uploadedCount} image(s) uploaded successfully.`
      );

      await onUploaded?.();
    }

    if (failedFiles.length > 0) {
      setError(
        `${failedFiles.length} image(s) failed to upload. They remain selected so you can retry without re-uploading successful images.`
      );
    } else if (uploadedCount > 0) {
      setFiles([]);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }

    setUploading(false);
  }

  return (
    <div className="rounded-xl border bg-white p-6">
      <h3 className="mb-5 text-lg font-bold">
        Upload Radiology Images
      </h3>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        disabled={uploading}
        className="w-full rounded-lg border p-3"
        onChange={(event) => handleFiles(event.target.files)}
      />

      <p className="mt-2 text-sm text-gray-500">
        Supported formats: JPEG and PNG. Each image is uploaded separately.
      </p>

      {files.length > 0 && (
        <div className="mt-5 rounded-lg bg-gray-50 p-4">
          <div className="mb-3 font-semibold">
            Selected Files ({files.length})
          </div>

          <ul className="space-y-2 text-sm">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="flex justify-between gap-4"
              >
                <span className="break-all">{file.name}</span>

                <span className="shrink-0 text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
        <label className="mb-2 block font-semibold">
          Description
        </label>

        <textarea
          rows={3}
          value={description}
          disabled={uploading}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-lg border p-3 disabled:bg-gray-100"
          placeholder="Optional description..."
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => void upload()}
          disabled={uploading || files.length === 0}
          className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload Images"}
        </button>
      </div>
    </div>
  );
}
