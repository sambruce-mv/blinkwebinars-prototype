'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateWebinar, useRequestUploadUrl, useConfirmUpload, usePublishWebinar } from '@/hooks/use-webinars';
import { adminApiClient } from '@/lib/api-client';

const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-matroska'] as const;
type AcceptedVideoType = typeof ACCEPTED_VIDEO_TYPES[number];

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(Math.round(video.duration));
    };
    video.onerror = reject;
    video.src = URL.createObjectURL(file);
  });
}

export default function NewWebinarPage() {
  const router = useRouter();
  const createWebinar = useCreateWebinar();
  const requestUploadUrl = useRequestUploadUrl();
  const confirmUpload = useConfirmUpload();
  const publishWebinar = usePublishWebinar();

  const [title, setTitle] = useState('');
  const [hostName, setHostName] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && !ACCEPTED_VIDEO_TYPES.includes(file.type as AcceptedVideoType)) {
      setError('Unsupported file type. Please upload an MP4, WebM, MOV, or MKV video.');
      return;
    }
    setError(null);
    setVideoFile(file);
  }

  async function handleSubmit(publishAfter: boolean) {
    if (!title.trim() || !hostName.trim()) {
      setError('Title and host name are required.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      // 1. Create the webinar (DRAFT)
      const webinar = await createWebinar.mutateAsync({ title: title.trim(), hostName: hostName.trim(), description: description.trim() || undefined });

      // 2. Upload video if selected
      if (videoFile) {
        const { uploadUrl, gcsPath } = await adminApiClient.webinars.requestUploadUrl(webinar.id, {
          fileName: videoFile.name,
          contentType: videoFile.type,
        });

        // 3. PUT directly to the signed GCS URL
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100));
          };
          xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed: ${xhr.status}`)));
          xhr.onerror = () => reject(new Error('Upload failed'));
          xhr.open('PUT', uploadUrl);
          xhr.setRequestHeader('Content-Type', videoFile.type);
          xhr.send(videoFile);
        });

        // 4. Confirm upload with duration
        const duration = await getVideoDuration(videoFile);
        await adminApiClient.webinars.confirmUpload(webinar.id, { gcsPath, duration });
      }

      // 5. Publish if requested
      if (publishAfter && videoFile) {
        await publishWebinar.mutateAsync(webinar.id);
      }

      router.push('/webinars');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setIsSubmitting(false);
      setUploadProgress(null);
    }
  }

  const busy = isSubmitting;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="title-bold-6">New Webinar</h1>
        <p className="mt-1 body-sm text-content-secondary">Fill in the details and upload your video.</p>
      </div>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <label className="title-8 text-content-primary" htmlFor="title">
            Title <span className="text-destructive">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Sleep Mastery Webinar"
            disabled={busy}
            className="flex h-10 w-full rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          />
        </div>

        <div className="space-y-1.5">
          <label className="title-8 text-content-primary" htmlFor="hostName">
            Host Name <span className="text-destructive">*</span>
          </label>
          <input
            id="hostName"
            type="text"
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            placeholder="e.g. Dr. Michael Breus"
            disabled={busy}
            className="flex h-10 w-full rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
          />
        </div>

        <div className="space-y-1.5">
          <label className="title-8 text-content-primary" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional short description shown on the landing page"
            rows={3}
            disabled={busy}
            className="flex w-full rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="title-8 text-content-primary">Video</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center rounded-sm border border-dashed border-stroke-medium bg-alpha-faint px-6 py-8 cursor-pointer hover:bg-alpha-subtle transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_VIDEO_TYPES.join(',')}
              className="hidden"
              onChange={handleFileChange}
              disabled={busy}
            />
            {videoFile ? (
              <div className="text-center space-y-1">
                <p className="title-8 text-content-primary">{videoFile.name}</p>
                <p className="body-sm text-content-tertiary">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            ) : (
              <div className="text-center space-y-1">
                <p className="title-8 text-content-secondary">Click to select a video</p>
                <p className="body-sm text-content-tertiary">MP4, WebM, MOV, MKV — you can also save as draft without a video</p>
              </div>
            )}
          </div>
          {uploadProgress !== null && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-alpha-subtle overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="body-sm text-content-tertiary">Uploading… {uploadProgress}%</p>
            </div>
          )}
        </div>

        {error && <p className="body-sm text-destructive">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            onClick={() => router.back()}
            disabled={busy}
            className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => handleSubmit(false)}
            disabled={busy}
            className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-primary hover:bg-alpha-faint transition-colors disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save as Draft'}
          </button>
          <button
            onClick={() => handleSubmit(true)}
            disabled={busy || !videoFile}
            title={!videoFile ? 'Upload a video to publish' : undefined}
            className="rounded-sm px-4 py-2 title-8 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {busy ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  );
}
