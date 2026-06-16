'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useWebinar, useUpdateWebinar, useDeleteWebinar, usePublishWebinar, useUnpublishWebinar } from '@/hooks/use-webinars';
import { adminApiClient } from '@/lib/api-client';
import { Badge } from '@mindvalley-ai-advanced/ui';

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

export default function EditWebinarPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: webinar, isLoading } = useWebinar(id);
  const updateWebinar = useUpdateWebinar();
  const deleteWebinar = useDeleteWebinar();
  const publishWebinar = usePublishWebinar();
  const unpublishWebinar = useUnpublishWebinar();

  const [title, setTitle] = useState('');
  const [hostName, setHostName] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (webinar) {
      setTitle(webinar.title);
      setHostName(webinar.hostName);
      setDescription(webinar.description ?? '');
    }
  }, [webinar]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && !ACCEPTED_VIDEO_TYPES.includes(file.type as AcceptedVideoType)) {
      setError('Unsupported file type. Please upload an MP4, WebM, MOV, or MKV video.');
      return;
    }
    setError(null);
    setVideoFile(file);
  }

  async function handleSave() {
    if (!title.trim() || !hostName.trim()) {
      setError('Title and host name are required.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      await updateWebinar.mutateAsync({ id, data: { title: title.trim(), hostName: hostName.trim(), description: description.trim() || undefined } });

      if (videoFile) {
        const { uploadUrl, gcsPath } = await adminApiClient.webinars.requestUploadUrl(id, {
          fileName: videoFile.name,
          contentType: videoFile.type,
        });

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

        const duration = await getVideoDuration(videoFile);
        await adminApiClient.webinars.confirmUpload(id, { gcsPath, duration });
      }

      router.push('/webinars');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setIsSubmitting(false);
      setUploadProgress(null);
    }
  }

  async function handlePublishToggle() {
    setError(null);
    setIsSubmitting(true);
    try {
      if (webinar?.status === 'PUBLISHED') {
        await unpublishWebinar.mutateAsync(id);
      } else {
        await publishWebinar.mutateAsync(id);
      }
      router.push('/webinars');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsSubmitting(true);
    try {
      await deleteWebinar.mutateAsync(id);
      router.push('/webinars');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <p className="body-sm text-content-secondary">Loading…</p>;
  }

  if (!webinar) {
    return <p className="body-sm text-destructive">Webinar not found.</p>;
  }

  const isPublished = webinar.status === 'PUBLISHED';
  const busy = isSubmitting;

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="title-bold-6">Edit Webinar</h1>
          <div className="mt-2">
            <Badge variant={webinar.status === 'PUBLISHED' ? 'success' : webinar.status === 'DRAFT' ? 'warning' : 'secondary'}>
              {webinar.status}
            </Badge>
          </div>
        </div>
        <button
          onClick={() => setConfirmDelete(true)}
          disabled={busy}
          className="rounded-sm px-3 py-1.5 title-8 text-destructive border border-destructive/30 hover:bg-destructive/5 transition-colors disabled:opacity-50"
        >
          Delete
        </button>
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
            rows={3}
            disabled={busy}
            className="flex w-full rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="title-8 text-content-primary">Video</label>
          {webinar.videoUrl && !videoFile && (
            <video
              src={webinar.videoUrl}
              controls
              className="w-full rounded-sm bg-black"
            />
          )}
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
              <p className="title-8 text-content-secondary">
                {webinar.videoUrl ? 'Click to replace video' : 'Click to select a video'}
              </p>
            )}
          </div>
          {uploadProgress !== null && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-alpha-subtle overflow-hidden">
                <div className="h-full bg-primary transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="body-sm text-content-tertiary">Uploading… {uploadProgress}%</p>
            </div>
          )}
        </div>

        {error && <p className="body-sm text-destructive">{error}</p>}

        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="flex gap-3">
            <button
              onClick={() => router.back()}
              disabled={busy}
              className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={busy}
              className="rounded-sm px-4 py-2 title-8 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save'}
            </button>
          </div>
          {isPublished ? (
            <button
              onClick={handlePublishToggle}
              disabled={busy}
              className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-50"
            >
              Unpublish
            </button>
          ) : (
            <button
              onClick={handlePublishToggle}
              disabled={busy || (!webinar.videoUrl && !videoFile)}
              title={!webinar.videoUrl && !videoFile ? 'Upload a video to publish' : undefined}
              className="rounded-sm px-4 py-2 title-8 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Publish
            </button>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card-base rounded-md border border-stroke-light p-6 w-full max-w-sm space-y-4 shadow-lg">
            <p className="title-8 text-content-primary">Delete &ldquo;{webinar.title}&rdquo;?</p>
            <p className="body-sm text-content-secondary">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(false)}
                className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={busy}
                className="rounded-sm px-4 py-2 title-8 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                {busy ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
