import { useGetFeedStats } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Heart, Users, Activity } from "lucide-react";
import { motion } from "framer-motion";

export function Explore() {
  const { data: stats, isLoading } = useGetFeedStats();

  const statCards = [
    { title: "Total Thoughts", value: stats?.totalPosts, icon: Activity, color: "text-blue-400", bg: "bg-blue-400/10" },
    { title: "Total Echoes", value: stats?.totalComments, icon: MessageCircle, color: "text-purple-400", bg: "bg-purple-400/10" },
    { title: "Likes Today", value: stats?.likesToday, icon: Heart, color: "text-pink-400", bg: "bg-pink-400/10" },
    { title: "Posts Today", value: stats?.postsToday, icon: Users, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-20 bg-black/70 backdrop-blur-xl border-b border-white/10 px-4 py-3 sm:py-4">
        <h1 className="text-xl font-bold">Explore</h1>
      </div>
      
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">The Void in Numbers</h2>
          <p className="text-muted-foreground text-sm sm:text-base">Real-time statistics from the anonymous collective.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl bg-white/5" />
            ))
          ) : (
            statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="glass-panel p-6 flex flex-col justify-between h-32 sm:h-40 group hover:border-white/20 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`} />
                  </div>
                  <span className="font-medium text-muted-foreground text-sm sm:text-base">{stat.title}</span>
                </div>
                <div className="text-3xl sm:text-5xl font-bold font-mono tracking-tight mt-4">
                  {stat.value?.toLocaleString() ?? 0}
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div className="mt-12 glass-panel p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
          <h3 className="text-xl font-bold mb-4">About Void</h3>
          <p className="text-muted-foreground leading-relaxed">
            Void is an experiment in identity-less communication. When you strip away names, followers, and permanent handles, what remains? 
            <br/><br/>
            Every time you post, you are assigned a temporary ghost identity. You are everyone and no one. Speak freely, but remember: the void remembers everything, even if it forgets you.
          </p>
        </div>
      </div>
    </div>
  );
}
