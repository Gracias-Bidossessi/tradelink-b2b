import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { toast } from 'sonner';
import { Bell, Check, MessageCircle, UserCheck, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  message: string;
  channel: string;
  status: string;
  read_at: string | null;
  created_at: string;
}

function iconFor(title: string) {
  if (title.toLowerCase().includes('message')) return MessageCircle;
  if (title.toLowerCase().includes('vérifié')) return ShieldCheck;
  if (title.toLowerCase().includes('compte')) return UserCheck;
  return Bell;
}

export default function Notifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as NotificationRow[];
    },
  });

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  const markAllRead = async () => {
    if (!user) return;
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .is('read_at', null);
    if (error) {
      toast.error('Impossible de marquer les notifications comme lues.');
      return;
    }
    await refetch();
    await queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
  };

  const markOneRead = async (n: NotificationRow) => {
    if (n.read_at) return;
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', n.id);
    if (error) return;
    await refetch();
    await queryClient.invalidateQueries({ queryKey: ['unread-notifications'] });
  };

  return (
    <AppLayout>
      <div className="container py-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-muted-foreground">
                {unreadCount} notification{unreadCount > 1 ? 's' : ''} non lue{unreadCount > 1 ? 's' : ''}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <Check className="h-4 w-4 mr-2" />
              Tout marquer comme lu
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingSpinner size="lg" text="Chargement..." className="py-20" />
        ) : isError ? (
          <div className="text-center py-12 space-y-3">
            <p className="text-muted-foreground">Impossible de charger les notifications.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>Réessayer</Button>
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="Aucune notification"
            description="Vous êtes à jour. Les nouveaux messages et validations apparaîtront ici."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const Icon = iconFor(notification.title);
              return (
                <Card
                  key={notification.id}
                  className={cn(
                    'cursor-pointer transition-colors hover:bg-muted/50',
                    !notification.read_at && 'border-l-4 border-l-accent'
                  )}
                  onClick={() => markOneRead(notification)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-accent/10">
                        <Icon className="h-5 w-5 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className={cn('font-medium', !notification.read_at && 'font-semibold')}>
                            {notification.title}
                          </h3>
                          {!notification.read_at && (
                            <span className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-2" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(notification.created_at).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
