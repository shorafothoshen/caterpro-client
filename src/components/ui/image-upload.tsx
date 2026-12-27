"use client";
import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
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
  name,
  disabled = false,
  compact = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  name?: string;
  disabled?: boolean;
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
        title: "Not an image",
        description: "Please choose a JPG, PNG, WebP or GIF image.",
        variant: "error",
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "Image too large",
        description: "Maximum size is 10MB.",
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
          title: "Image uploaded",
          description: "The image is now hosted on ImgBB.",
          variant: "success",
        });
      } else {
        toast({
          title: "Upload failed",
          description: json?.message ?? "Please try again.",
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
          "flex items-center gap-4 rounded-2xl border border-dashed bg-ivory/60",
          compact ? "p-3" : "p-4",
          dragging ? "border-saffron bg-[#FBEED3]" : "border-border-warm",
        )}
      >
        {value ? (
          <Image
            src={value}
            alt={label || "Uploaded image"}
            width={compact ? 56 : 80}
            height={compact ? 56 : 80}
            unoptimized
            className={cn(
              "arch-sm shrink-0 object-cover",
              compact ? "h-14 w-14" : "h-20 w-20",
            )}
          />
        ) : (
          <span
            className={cn(
              "arch-sm flex shrink-0 items-center justify-center bg-[#FBEED3] text-burgundy",
              compact ? "h-14 w-14" : "h-20 w-20",
            )}
          >
            <ImagePlus className={compact ? "h-5 w-5" : "h-7 w-7"} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-warm">
            {uploading
              ? `Uploading to ImgBB... ${progress}%`
              : "Drag and drop an image here, or choose a file. JPG, PNG, WebP or GIF, up to 10MB."}
          </p>
          {uploading && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#FBEED3]">
              <div
                className="h-full rounded-full bg-saffron transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {value ? "Replace Image" : "Upload Image"}
            </Button>
            {value && !uploading && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onChange("")}
                className="text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            )}
          </div>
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
    </div>
  );
}
