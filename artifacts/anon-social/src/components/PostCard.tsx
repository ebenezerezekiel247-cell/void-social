import { useState, useRef, useCallback } from "react";
import { Link } from "wouter";
import { Ghost, Heart, MessageCircle, Share, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useLikePost } from "@workspace/api-client-react";
import type { Post } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import { getGetPostQueryKey, getListPostsQueryKey, getGetTrendingPostsQueryKey } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
  isDetail?: boolean;
}

export function PostCard({ post, isDetail = false }: PostCardProps) {
  const queryClient = useQueryClient();
  const [isLikedLocally, setIsLikedLocally] = useState(false);
  const [localLikeCount, setLocalLikeCount] = useState(post.likeCount);

  const likeMutation = useLikePost({
    mutation: {
      onSuccess: (data) => {
        // We handle UI optimism locally, but we can sync on success
        setIsLikedLocally(data.liked);
        setLocalLikeCount(data.likeCount);
        
        // Patch caches
        const keysToPatch = [
          getGetPostQueryKey(post.id),
        ];
        
        keysToPatch.forEach(key => {
          queryClient.setQueryData(key, (old: any) => {
            if (!old) return old;
            return { ...old, likeCount: data.likeCount };
          });
        });
      }
    }
  });

  const handleLike = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Optimistic
    const newLikedState = !isLikedLocally;
    setIsLikedLocally(newLikedState);
    setLocalLikeCount(prev => newLikedState ? prev + 1 : prev - 1);
    
    likeMutation.mutate({ postId: post.id });
  }, [isLikedLocally, likeMutation, post.id]);

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }).replace("about ", "");

  const CardWrapper = isDetail ? "div" : Link;
  const wrapperProps = isDetail ? {} : { href: `/post/${post.id}` };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`border-b border-white/10 ${isDetail ? 'p-4 sm:p-6' : 'hover:bg-white/[0.02] transition-colors cursor-pointer p-4 sm:p-5'}`}
    >
      <CardWrapper {...wrapperProps} className={isDetail ? "" : "block"}>
        <div className="flex gap-3 sm:gap-4">
          <div className="shrink-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full glass-panel flex items-center justify-center bg-white/5">
              <Ghost className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-1">
              <div className="flex items-center gap-2 overflow-hidden text-sm sm:text-base">
                <span className="font-bold text-white truncate">Anonymous</span>
                <span className="text-muted-foreground truncate">@{post.anonHandle}</span>
                <span className="text-muted-foreground hidden sm:inline">·</span>
                <span className="text-muted-foreground shrink-0">{timeAgo}</span>
              </div>
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                className="text-muted-foreground hover:text-primary transition-colors p-1 rounded-full hover:bg-primary/10 -mt-1 -mr-1"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
            
            <div className={`whitespace-pre-wrap text-foreground/90 ${isDetail ? 'text-lg sm:text-xl leading-relaxed mt-2' : 'text-sm sm:text-base'} mb-3`}>
              {post.content}
            </div>
            
            {post.imageUrl && (
              <div className="mb-4 rounded-2xl overflow-hidden border border-white/10 max-h-[400px] sm:max-h-[500px]">
                <img 
                  src={post.imageUrl} 
                  alt="Post attachment" 
                  className="w-full h-full object-cover object-center bg-black/50"
                  loading="lazy"
                />
              </div>
            )}
            
            <div className="flex items-center justify-between text-muted-foreground max-w-md mt-4">
              <button 
                className="flex items-center gap-2 hover:text-primary group transition-colors"
                onClick={isDetail ? undefined : (e) => { 
                  // Let it navigate, or we could preventDefault to just focus input, but navigating is fine
                }}
              >
                <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-xs sm:text-sm">{post.commentCount}</span>
              </button>
              
              <button 
                onClick={handleLike}
                className={`flex items-center gap-2 group transition-colors ${isLikedLocally ? 'text-pink-500' : 'hover:text-pink-500'}`}
              >
                <div className="p-2 rounded-full group-hover:bg-pink-500/10 transition-colors relative">
                  <AnimatePresence>
                    {isLikedLocally && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute inset-0 bg-pink-500/20 rounded-full"
                      />
                    )}
                  </AnimatePresence>
                  <motion.div
                    animate={isLikedLocally ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isLikedLocally ? 'fill-pink-500 text-pink-500' : ''}`} />
                  </motion.div>
                </div>
                <span className="text-xs sm:text-sm">{localLikeCount}</span>
              </button>
              
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                className="flex items-center gap-2 hover:text-primary group transition-colors"
              >
                <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                  <Share className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </CardWrapper>
    </motion.div>
  );
}
