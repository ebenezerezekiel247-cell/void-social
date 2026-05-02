import { useState, useRef } from "react";
import { Ghost, Image as ImageIcon, X, Loader2, LogIn } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useCreatePost } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListPostsQueryKey, getGetFeedStatsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Show } from "@clerk/react";
import { Link } from "wouter";

function SignedOutCompose() {
  return (
    <div className="p-6 border-b border-white/10 flex items-center gap-4">
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full glass-panel flex items-center justify-center bg-white/5 shrink-0">
        <Ghost className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
      </div>
      <div className="flex-1 flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm sm:text-base">
          Sign in to post anonymously into the void
        </p>
        <Link href="/sign-in">
          <Button size="sm" className="rounded-full shrink-0 gap-2">
            <LogIn className="w-4 h-4" />
            Sign in
          </Button>
        </Link>
      </div>
    </div>
  );
}

function SignedInCompose() {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createMutation = useCreatePost({
    mutation: {
      onSuccess: () => {
        setContent("");
        setImageFile(null);
        setImagePreview(null);
        toast({ title: "Post dropped into the void." });
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetFeedStatsQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to post", variant: "destructive" });
      }
    }
  });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Image too large (max 5MB)", variant: "destructive" });
        return;
      }
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !imageFile) return;

    let imageUrl = null;

    if (imageFile) {
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append('file', imageFile);

        const response = await fetch('/api/media', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) throw new Error("Upload failed");

        const data = await response.json();
        imageUrl = data.url;
      } catch (err) {
        setIsUploading(false);
        toast({ title: "Image upload failed", variant: "destructive" });
        return;
      }
      setIsUploading(false);
    }

    createMutation.mutate({ data: { content: content.trim(), imageUrl } });
  };

  const isSubmitting = createMutation.isPending || isUploading;

  return (
    <div className="p-4 sm:p-6 border-b border-white/10 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

      <div className="flex gap-3 sm:gap-4 relative z-10">
        <div className="shrink-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full glass-panel flex items-center justify-center bg-primary/10 text-primary">
            <Ghost className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full bg-transparent border-none resize-none focus-visible:ring-0 text-lg sm:text-xl p-0 min-h-[60px] sm:min-h-[80px] placeholder:text-muted-foreground/60 text-foreground"
            maxLength={280}
          />

          <AnimatePresence>
            {imagePreview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="relative mb-4 rounded-2xl overflow-hidden border border-white/10"
              >
                <img src={imagePreview} alt="Preview" className="w-full max-h-[300px] object-cover bg-black/50" />
                <button
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md rounded-full hover:bg-black/70 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="border-t border-white/10 pt-3 mt-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
              <Button
                variant="ghost"
                size="icon"
                className="text-primary hover:text-primary hover:bg-primary/10 rounded-full"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
              >
                <ImageIcon className="w-5 h-5" />
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <span className={`text-xs ${content.length > 250 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {content.length}/280
              </span>
              <Button
                onClick={handleSubmit}
                disabled={(!content.trim() && !imageFile) || isSubmitting}
                className="rounded-full px-6 font-bold"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Post"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ComposeBox() {
  return (
    <>
      <Show when="signed-out">
        <SignedOutCompose />
      </Show>
      <Show when="signed-in">
        <SignedInCompose />
      </Show>
    </>
  );
}
