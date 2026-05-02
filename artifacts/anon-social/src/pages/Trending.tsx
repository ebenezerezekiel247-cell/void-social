import { useGetTrendingPosts } from "@workspace/api-client-react";
import { PostCard } from "@/components/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame } from "lucide-react";

export function Trending() {
  const { data, isLoading } = useGetTrendingPosts({ limit: 20 });

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-20 bg-black/70 backdrop-blur-xl border-b border-white/10 px-4 py-3 sm:py-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          Trending <Flame className="w-5 h-5 text-orange-500" />
        </h1>
      </div>
      
      <div className="p-4 sm:p-6 border-b border-white/10 bg-gradient-to-b from-orange-500/10 to-transparent">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Most engaging whispers</h2>
        <p className="text-muted-foreground text-sm sm:text-base">What the city is thinking about right now.</p>
      </div>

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
                </div>
              </div>
            ))}
          </div>
        ) : data?.posts?.length ? (
          data.posts.map((post, i) => (
            <div key={post.id} className="relative">
              <div className="absolute left-2 top-4 sm:left-4 z-10 text-4xl sm:text-5xl font-black text-white/[0.03] pointer-events-none italic">
                {i + 1}
              </div>
              <PostCard post={post} />
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh]">
            <h2 className="text-2xl font-bold mb-2">Nothing trending yet</h2>
            <p className="text-muted-foreground">It's quiet in the void today.</p>
          </div>
        )}
      </div>
    </div>
  );
}
