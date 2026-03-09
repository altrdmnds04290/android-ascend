import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { X, Twitter, Instagram, Youtube, MessageCircle, Share2, Heart, Users } from 'lucide-react';

const socialPlatforms = [
  { id: 'twitter', name: 'Twitter/X', icon: Twitter, color: 'hsl(200 100% 50%)' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'hsl(340 80% 55%)' },
  { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'hsl(0 100% 50%)' },
  { id: 'discord', name: 'Discord', icon: MessageCircle, color: 'hsl(235 85% 65%)' },
];

const recentActivity = [
  { id: 1, platform: 'twitter', content: 'Just posted a new update!', likes: 42, time: '2m ago' },
  { id: 2, platform: 'instagram', content: 'New story available', likes: 128, time: '15m ago' },
  { id: 3, platform: 'youtube', content: 'New video uploaded', likes: 1.2, time: '1h ago' },
];

export const RightDrawer = () => {
  const { rightDrawerOpen, toggleRightDrawer } = useAppStore();

  return (
    <div className={cn('drawer drawer-right', rightDrawerOpen && 'open')}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <button 
          onClick={toggleRightDrawer}
          className="p-2 rounded-lg glass-hover"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold gradient-text font-display tracking-wider">SOCIAL</h2>
      </div>

      {/* Quick share */}
      <div className="p-4 border-b border-border/50">
        <button className="w-full btn-neon flex items-center justify-center gap-2">
          <Share2 className="w-5 h-5" />
          <span>Quick Share</span>
        </button>
      </div>

      {/* Platform connections */}
      <div className="p-4 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Connected Platforms</h3>
        <div className="grid grid-cols-2 gap-2">
          {socialPlatforms.map((platform) => (
            <button
              key={platform.id}
              className="flex items-center gap-2 p-3 rounded-xl glass-hover"
              style={{ borderColor: `${platform.color}30` }}
            >
              <platform.icon className="w-5 h-5" style={{ color: platform.color }} />
              <span className="text-sm">{platform.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="p-4 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Today's Stats</h3>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Heart className="w-5 h-5 text-accent mb-1" />
            <span className="text-lg font-bold">2.4K</span>
            <span className="text-xs text-muted-foreground">Likes</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Users className="w-5 h-5 text-primary mb-1" />
            <span className="text-lg font-bold">156</span>
            <span className="text-xs text-muted-foreground">New</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Share2 className="w-5 h-5 text-secondary mb-1" />
            <span className="text-lg font-bold">89</span>
            <span className="text-xs text-muted-foreground">Shares</span>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="flex-1 p-4 overflow-auto hide-scrollbar">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="p-3 rounded-xl glass-hover">
              <p className="text-sm mb-1">{activity.content}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{activity.platform}</span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {typeof activity.likes === 'number' && activity.likes >= 1000 
                    ? `${activity.likes}K` 
                    : activity.likes}
                </span>
                <span>{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
