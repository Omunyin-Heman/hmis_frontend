"use client";

import { useRef, useState } from "react";

interface Attachment {
  id: number;
  name: string;
  type: string;
  size: string;
  uploaded: string;
}

export default function AttachmentsWorkspace() {
  const fileInput = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<Attachment[]>([
    {
      id: 1,
      name: "Chest_Xray.pdf",
      type: "PDF",
      size: "1.2 MB",
      uploaded: "Today",
    },
    {
      id: 2,
      name: "CBC_Result.pdf",
      type: "PDF",
      size: "350 KB",
      uploaded: "Today",
    },
  ]);

  function uploadFiles() {
    fileInput.current?.click();
  }

  function handleFiles(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selected = event.target.files;

    if (!selected) return;

    const newFiles: Attachment[] = Array.from(selected).map(
      (file, index) => ({
        id: Date.now() + index,
        name: file.name,
        type: file.type || "Unknown",
        size: `${(file.size / 1024).toFixed(1)} KB`,
        uploaded: "Now",
      })
    );

    setFiles((prev) => [...newFiles, ...prev]);

    // Future
    // POST /clinical/attachments/
  }

  function removeFile(id: number) {
    setFiles(files.filter((file) => file.id !== id));
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">
          Clinical Attachments
        </h2>

        <p className="text-gray-500">
          Upload reports, images and supporting clinical documents.
        </p>

      </div>

      <div
        className="border-2 border-dashed border-blue-300 rounded-xl p-12 text-center cursor-pointer hover:bg-blue-50 transition"
        onClick={uploadFiles}
      >
        <div className="text-5xl mb-4">📎</div>

        <h3 className="text-lg font-semibold">
          Upload Clinical Documents
        </h3>

        <p className="text-gray-500 mt-2">
          Drag & drop files here or click to browse.
        </p>

        <input
          ref={fileInput}
          hidden
          multiple
          type="file"
          onChange={handleFiles}
        />

      </div>

      <div className="rounded-xl border">

        <div className="border-b px-5 py-4 font-semibold">
          Uploaded Attachments
        </div>

        {files.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No attachments uploaded.
          </div>
        ) : (
          <div className="divide-y">

            {files.map((file) => (

              <div
                key={file.id}
                className="flex items-center justify-between px-5 py-4"
              >
                <div>

                  <div className="font-medium">
                    {file.name}
                  </div>

                  <div className="text-sm text-gray-500">
                    {file.type} • {file.size} • {file.uploaded}
                  </div>

                </div>

                <div className="flex gap-3">

                  <button
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View
                  </button>

                  <button
                    className="text-red-600 hover:text-red-800"
                    onClick={() => removeFile(file.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

      <div className="flex justify-end">

        <button
          onClick={uploadFiles}
          className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold"
        >
          Upload Files
        </button>

      </div>

    </div>
  );
}