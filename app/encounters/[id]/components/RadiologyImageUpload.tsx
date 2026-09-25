"use client";

import { useRef, useState } from "react";

import { uploadRadiologyImages } from "@/app/lib/api";

interface Props {
  orderId: number;
  onUploaded?: () => void;
}

export default function RadiologyImageUpload({
  orderId,
  onUploaded,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return;

    setFiles(Array.from(fileList));
  }

  async function upload() {
    if (files.length === 0) {
      alert("Please select at least one image.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append("order", String(orderId));
      formData.append("description", description);

      files.forEach((file) => {
        formData.append("images", file);
      });

      await uploadRadiologyImages(formData);

      alert("Images uploaded successfully.");

      setFiles([]);
      setDescription("");

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      onUploaded?.();

    } catch (error) {
      console.error(error);
      alert("Failed to upload images.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border bg-white p-6">

      <h3 className="text-lg font-bold mb-5">
        Upload Radiology Images
      </h3>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.pdf,.dcm"
        className="w-full rounded-lg border p-3"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {files.length > 0 && (
        <div className="mt-5 rounded-lg bg-gray-50 p-4">

          <div className="font-semibold mb-3">
            Selected Files
          </div>

          <ul className="space-y-2 text-sm">

            {files.map((file, index) => (
              <li
                key={index}
                className="flex justify-between"
              >
                <span>{file.name}</span>

                <span className="text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </li>
            ))}

          </ul>

        </div>
      )}

      <div className="mt-6">

        <label className="block mb-2 font-semibold">
          Description
        </label>

        <textarea
          rows={3}
          value={description}
          onChange={(e) =>
            setDescription(e.target.value)
          }
          className="w-full rounded-lg border p-3"
          placeholder="Optional description..."
        />

      </div>

      <div className="mt-6 flex justify-end">

        <button
          onClick={upload}
          disabled={uploading}
          className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {uploading
            ? "Uploading..."
            : "Upload Images"}
        </button>

      </div>

    </div>
  );
}