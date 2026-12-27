"use client";
import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";
import { CheckCircle2, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

// Uploads the chosen image to ImgBB through /api/upload (the API key
// stays on the server) and puts the returned URL into the same field
// the form already saves.
export function ImageUpload({
  value,
  onChange,
  label = "Image",
  title = "Add a photo",
  helper = "This photo will be shown to visitors. JPG or PNG, up to 10MB.",
  name,
  disabled = false,
  compact = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  title?: string;
  helper?: string;
  name?: string;
  disabled?: boolean;
  // Half-width layout (register page, beside the phone field):
  // photo and text on top, upload button full width below.
  compact?: boolean;
}) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  function upload(file: File) {
    if (uploading || disabled) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "That file is not a photo",
        description: "Please choose a JPG, PNG, WebP or GIF photo from your device.",
        variant: "error",
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "This photo is too large",
        description: "Please choose a photo smaller than 10MB.",
        variant: "error",
      });
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    if (name) formData.set("name", name);

    setUploading(true);
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      setUploading(false);
      let json: {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      } | null = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        json = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && json?.data?.url) {
        onChange(json.data.url);
        toast({
          title: "Photo uploaded",
          description: "Your photo is ready. It will be saved with this form.",
          variant: "success",
        });
      } else {
        toast({
          title: "Photo could not be uploaded",
          description: json?.message ?? "Please check your connection and try again.",
          variant: "error",
        });
      }
    };
    xhr.onerror = () => {
      setUploading(false);
      toast({
        title: "Upload failed",
        description: "Could not reach the server. Please try again.",
        variant: "error",
      });
    };
    xhr.send(formData);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) upload(file);
  }

  return (
    <div>
      {label && <Label>{label}</Label>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "rounded-2xl border bg-white shadow-[0_6px_20px_rgba(69,19,28,0.05)] transition-colors",
          compact
            ? "flex flex-col gap-2.5 px-3 py-3"
            : "flex flex-wrap items-center gap-3.5 px-3.5 py-3 sm:flex-nowrap",
          dragging
            ? "border-saffron bg-[#FDF3DF] ring-2 ring-saffron/30"
            : "border-border-warm hover:border-saffron/70",
        )}
      >
        <div
          className={cn(
            "flex items-center",
            compact ? "gap-3" : "contents",
          )}
        >
        <span className="relative shrink-0">
          {value ? (
            <Image
              src={value}
              alt={label || "Uploaded photo"}
              width={64}
              height={64}
              unoptimized
              className={cn(
                "arch-sm object-cover ring-1 ring-border-warm",
                compact ? "h-12 w-12" : "h-16 w-16",
              )}
            />
          ) : (
            <span
              className={cn(
                "arch-sm flex items-center justify-center bg-[#FBEED3] text-burgundy",
                compact ? "h-12 w-12" : "h-16 w-16",
              )}
            >
              <ImagePlus className={compact ? "h-5 w-5" : "h-6 w-6"} />
            </span>
          )}
          {value && !uploading && (
            <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 text-emerald-600 shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}
        </span>
        <div
          className={cn(
            "min-w-0 flex-1",
            compact ? "basis-0" : "basis-48",
          )}
        >
          <p
            className={cn(
              "font-semibold text-charcoal",
              compact ? "text-[13px] leading-snug" : "text-sm",
            )}
          >
            {uploading
              ? "Uploading your photo..."
              : value
                ? "Photo added"
                : title}
          </p>
          <p
            className={cn(
              "mt-0.5 leading-relaxed text-muted-warm",
              compact ? "text-[11px]" : "text-xs",
            )}
          >
            {uploading
              ? `${progress}% uploaded. Please wait a moment.`
              : value
                ? "Looking good. You can change it or remove it before saving."
                : helper}
          </p>
          {uploading && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#FBEED3]">
              <div
                className="h-full rounded-full bg-saffron transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5",
            compact ? "w-full" : "shrink-0",
          )}
        >
          <Button
            type="button"
            variant={value ? "outline" : "default"}
            size="sm"
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
            className={compact ? "flex-1" : undefined}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Uploading" : value ? "Change" : "Upload Photo"}
          </Button>
          {value && !uploading && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => onChange("")}
              aria-label="Remove photo"
              title="Remove photo"
              className="px-2 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }}
        />
      </div>
      {!value && !uploading && !compact && (
        <p className="mt-1.5 text-[11px] text-muted-warm">
          You can also drag a photo from your device and drop it here.
        </p>
      )}
    </div>
  );
}
