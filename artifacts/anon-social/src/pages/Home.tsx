import { useListPosts } from "@workspace/api-client-react";
import { ComposeBox } from "@/components/ComposeBox";
import { PostCard } from "@/components/PostCard";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data, isLoading } = useListPosts();

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-20 bg-black/70 backdrop-blur-xl border-b border-white/10 px-4 py-3 sm:py-4">
        <h1 className="text-xl font-bold">Home</h1>
      </div>
      
      <ComposeBox />
      
      <div className="flex-1 divide-y divide-white/5">
        {isLoading ? (
          <div className="p-4 space-y-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-12 h-12 rounded-full bg-white/5 shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/3 bg-white/5" />
                  <Skeleton className="h-4 w-full bg-white/5" />
                  <Skeleton className="h-4 w-5/6 bg-white/5" />
                  <Skeleton className="h-32 w-full rounded-2xl bg-white/5 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : data?.posts?.length ? (
          data.posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh]">
            <div className="w-20 h-20 rounded-full glass-panel flex items-center justify-center mb-6">
              <span className="text-3xl opacity-50">#</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">The void is empty</h2>
            <p className="text-muted-foreground max-w-[250px]">Be the first to share your thoughts.</p>
          </div>
        )}
      </div>
    </div>
  );
}
