import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetPost, useListComments, useCreateComment, useLikeComment } from "@workspace/api-client-react";
import { PostCard } from "@/components/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Ghost, Heart, Loader2, LogIn } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetPostQueryKey, getListCommentsQueryKey } from "@workspace/api-client-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { Show } from "@clerk/react";

function CommentItem({ comment }: { comment: any }) {
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.likeCount);

  const likeMutation = useLikeComment({
    mutation: {
      onSuccess: (data) => {
        setIsLiked(data.liked);
        setLikeCount(data.likeCount);
      }
    }
  });

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-white/5 hover:bg-white/[0.01] transition-colors">
      <div className="flex gap-3 sm:gap-4">
        <div className="shrink-0">
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
            <Ghost className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 text-sm">
            <span className="font-bold text-white">Anonymous</span>
            <span className="text-muted-foreground">@{comment.anonHandle}</span>
            <span className="text-muted-foreground hidden sm:inline">·</span>
            <span className="text-muted-foreground">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }).replace("about ", "")}
            </span>
          </div>
          <div className="text-foreground/90 whitespace-pre-wrap text-sm sm:text-base mb-2">
            {comment.content}
          </div>
          <div className="flex items-center">
            <Show when="signed-in">
              <button
                onClick={() => {
                  setIsLiked(!isLiked);
                  setLikeCount((prev: number) => !isLiked ? prev + 1 : prev - 1);
                  likeMutation.mutate({ commentId: comment.id });
                }}
                className={`flex items-center gap-1.5 group transition-colors text-xs sm:text-sm ${isLiked ? 'text-pink-500' : 'text-muted-foreground hover:text-pink-500'}`}
              >
                <div className="p-1.5 rounded-full group-hover:bg-pink-500/10 transition-colors">
                  <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
                </div>
                <span>{likeCount}</span>
              </button>
            </Show>
            <Show when="signed-out">
              <span className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground/50">
                <div className="p-1.5">
                  <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <span>{likeCount}</span>
              </span>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentBox({ postId, id }: { postId: string; id: string }) {
  const [commentContent, setCommentContent] = useState("");
  const queryClient = useQueryClient();

  const createCommentMutation = useCreateComment({
    mutation: {
      onSuccess: () => {
        setCommentContent("");
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(id) });
      }
    }
  });

  return (
    <div className="p-4 sm:p-6 border-b border-white/10 flex gap-3 sm:gap-4 bg-white/[0.01]">
      <div className="shrink-0 mt-1">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Ghost className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
        </div>
      </div>
      <div className="flex-1">
        <Textarea
          value={commentContent}
          onChange={(e) => setCommentContent(e.target.value)}
          placeholder="Post your reply"
          className="w-full bg-transparent border-none resize-none focus-visible:ring-0 text-base sm:text-lg p-0 min-h-[40px] placeholder:text-muted-foreground/60 text-foreground"
          maxLength={280}
        />
        <div className="flex justify-between items-center mt-2">
          <span className={`text-xs ${commentContent.length > 250 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {commentContent.length}/280
          </span>
          <Button
            onClick={() => createCommentMutation.mutate({ postId, data: { content: commentContent } })}
            disabled={!commentContent.trim() || createCommentMutation.isPending}
            className="rounded-full px-5 h-9"
          >
            {createCommentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reply"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SignedOutReplyPrompt() {
  return (
    <div className="p-4 sm:p-6 border-b border-white/10 flex items-center gap-4 bg-white/[0.01]">
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
        <Ghost className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground text-sm flex-1">Sign in to reply to this post</p>
      <Link href="/sign-in">
        <Button size="sm" className="rounded-full shrink-0 gap-2">
          <LogIn className="w-4 h-4" />
          Sign in
        </Button>
      </Link>
    </div>
  );
}

export function PostDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: post, isLoading: isPostLoading } = useGetPost(id, {
    query: { enabled: !!id, queryKey: getGetPostQueryKey(id) }
  });

  const { data: comments, isLoading: isCommentsLoading } = useListComments(id, {
    query: { enabled: !!id, queryKey: getListCommentsQueryKey(id) }
  });

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-20 bg-black/70 backdrop-blur-xl border-b border-white/10 px-2 sm:px-4 py-2 sm:py-3 flex items-center gap-4 sm:gap-6">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Post</h1>
      </div>

      {isPostLoading ? (
        <div className="p-4 sm:p-6 space-y-4 border-b border-white/10">
          <div className="flex gap-4">
            <Skeleton className="w-12 h-12 rounded-full bg-white/5 shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-1/3 bg-white/5" />
              <Skeleton className="h-4 w-1/4 bg-white/5" />
            </div>
          </div>
          <Skeleton className="h-4 w-full bg-white/5" />
          <Skeleton className="h-4 w-5/6 bg-white/5" />
        </div>
      ) : post ? (
        <PostCard post={post} isDetail />
      ) : (
        <div className="p-8 text-center text-muted-foreground">Post not found</div>
      )}

      {post && (
        <>
          <Show when="signed-in">
            <CommentBox postId={id} id={id} />
          </Show>
          <Show when="signed-out">
            <SignedOutReplyPrompt />
          </Show>
        </>
      )}

      <div className="flex-1 pb-20">
        {isCommentsLoading ? (
          <div className="p-4 space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-8 h-8 rounded-full bg-white/5 shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/4 bg-white/5" />
                  <Skeleton className="h-4 w-full bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : comments?.length ? (
          comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground text-sm">
            No echoes yet.
          </div>
        )}
      </div>
    </div>
  );
}
