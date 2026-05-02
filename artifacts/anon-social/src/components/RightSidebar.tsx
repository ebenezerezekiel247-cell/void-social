import { useGetFeedStats, useGetTrendingPosts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "./ui/skeleton";

export function RightSidebar() {
  const { data: stats, isLoading: statsLoading } = useGetFeedStats();
  const { data: trending, isLoading: trendingLoading } = useGetTrendingPosts({ limit: 4 });

  return (
    <div className="h-full w-full py-4 px-4 overflow-y-auto no-scrollbar space-y-6">
      {/* Search mock */}
      <div className="sticky top-0 z-10 pb-2 bg-black/80 backdrop-blur-xl">
        <div className="glass-panel rounded-full h-12 flex items-center px-4 text-muted-foreground">
          <span className="text-sm">Search Void...</span>
        </div>
      </div>

      <div className="glass-panel p-5 flex flex-col gap-4">
        <h2 className="text-xl font-bold font-sans">Void Pulse</h2>
        {statsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full bg-white/5" />
            <Skeleton className="h-10 w-full bg-white/5" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-white/5">
              <span className="text-muted-foreground text-sm">Posts Today</span>
              <span className="font-bold text-lg">{stats?.postsToday?.toLocaleString() ?? 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm">Likes Today</span>
              <span className="font-bold text-lg text-primary">{stats?.likesToday?.toLocaleString() ?? 0}</span>
            </div>
          </div>
        )}
      </div>

      <div className="glass-panel p-5 flex flex-col gap-4">
        <h2 className="text-xl font-bold font-sans">Trending Whispers</h2>
        {trendingLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-1/3 bg-white/5" />
                <Skeleton className="h-8 w-full bg-white/5" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {trending?.posts?.map((post, index) => (
              <Link key={post.id} href={`/post/${post.id}`}>
                <div className="cursor-pointer group flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium text-white/40">{index + 1} · Trending</span>
                  </div>
                  <div className="font-medium text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {post.content}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {post.likeCount} likes · {post.commentCount} comments
                  </div>
                </div>
              </Link>
            ))}
            {(!trending?.posts || trending.posts.length === 0) && (
              <div className="text-sm text-muted-foreground text-center py-4">
                No trending posts yet.
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="text-xs text-muted-foreground/50 px-2 text-center pb-8">
        &copy; {new Date().getFullYear()} Void. Pure anonymous thought.
      </div>
    </div>
  );
}
