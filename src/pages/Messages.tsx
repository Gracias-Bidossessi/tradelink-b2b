import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/common/EmptyState';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { Search, Send, ArrowLeft, MessageCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Conversation {
  user_id: string;
  full_name: string;
  company_name: string | null;
  profile_image: string | null;
  verified: boolean;
  last_message: string;
  last_time: string;
  unread: number;
}

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message_text: string;
  attachment_url: string | null;
  attachment_type: string | null;
  created_at: string;
  read_at: string | null;
}

const getInitials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Fetch conversations
  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      try {
        // Get all messages involving the user
        const { data: allMessages, error } = await supabase
          .from('messages')
          .select('*')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Group by conversation partner
        const partnerMap = new Map<string, { lastMsg: any; unread: number }>();
        (allMessages || []).forEach((msg) => {
          const partnerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
          if (!partnerMap.has(partnerId)) {
            partnerMap.set(partnerId, { lastMsg: msg, unread: 0 });
          }
          if (msg.receiver_id === user.id && !msg.read_at) {
            const entry = partnerMap.get(partnerId)!;
            entry.unread++;
          }
        });

        if (partnerMap.size === 0) {
          setConversations([]);
          setIsLoading(false);
          return;
        }

        // Fetch partner profiles
        const partnerIds = Array.from(partnerMap.keys());
        const { data: profiles } = await supabase
          .from('public_profiles')
          .select('id, full_name, company_name, profile_image')
          .in('id', partnerIds);

        // Fetch partner verification
        const { data: roles } = await supabase
          .from('user_roles')
          .select('user_id, verified')
          .in('user_id', partnerIds);

        const convos: Conversation[] = partnerIds.map((pid) => {
          const entry = partnerMap.get(pid)!;
          const profile = profiles?.find((p) => p.id === pid);
          const role = roles?.find((r) => r.user_id === pid);
          return {
            user_id: pid,
            full_name: profile?.full_name || 'Utilisateur',
            company_name: profile?.company_name || null,
            profile_image: profile?.profile_image || null,
            verified: role?.verified || false,
            last_message: entry.lastMsg.message_text,
            last_time: entry.lastMsg.created_at,
            unread: entry.unread,
          };
        });

        convos.sort((a, b) => new Date(b.last_time).getTime() - new Date(a.last_time).getTime());
        setConversations(convos);
      } catch (error) {
        console.error('Error fetching conversations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConversations();
  }, [user]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!user || !selectedUserId) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${selectedUserId}),and(sender_id.eq.${selectedUserId},receiver_id.eq.${user.id})`
        )
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching messages:', error);
        return;
      }

      setMessages((data as Message[]) || []);

      // Mark unread messages as read
      const unreadIds = (data || [])
        .filter((m) => m.receiver_id === user.id && !m.read_at)
        .map((m) => m.id);
      if (unreadIds.length > 0) {
        await supabase
          .from('messages')
          .update({ read_at: new Date().toISOString() })
          .in('id', unreadIds);
      }
    };

    fetchMessages();

    // Subscribe to realtime messages
    const channel = supabase
      .channel(`messages-${selectedUserId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as Message;
          if (
            (newMsg.sender_id === user.id && newMsg.receiver_id === selectedUserId) ||
            (newMsg.sender_id === selectedUserId && newMsg.receiver_id === user.id)
          ) {
            setMessages((prev) => (prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]));
            // Mark as read if received
            if (newMsg.receiver_id === user.id) {
              supabase.from('messages').update({ read_at: new Date().toISOString() }).eq('id', newMsg.id);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || !selectedUserId || isSending) return;

    setIsSending(true);
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: selectedUserId,
          message_text: newMessage.trim(),
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setMessages((prev) => (prev.some((m) => m.id === (data as Message).id) ? prev : [...prev, data as Message]));
      }
      setNewMessage('');
    } catch (error: any) {
      toast.error('Échec de l\'envoi du message');
    } finally {
      setIsSending(false);
    }
  };

  const handleImageSend = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !selectedUserId) return;

    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      toast.error('Format non supporté (JPG, PNG, WEBP uniquement)');
      return;
    }

    setIsSending(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `messages/${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('products').upload(path, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(path);

      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: selectedUserId,
          message_text: '📷 Image',
          attachment_url: publicUrl,
          attachment_type: 'image',
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setMessages((prev) => (prev.some((m) => m.id === (data as Message).id) ? prev : [...prev, data as Message]));
      }
    } catch {
      toast.error('Échec de l\'envoi de l\'image');
    } finally {
      setIsSending(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const selectedConv = conversations.find((c) => c.user_id === selectedUserId);

  const filteredConversations = conversations.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company_name && c.company_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return 'À l\'instant';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return d.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('fr', { day: 'numeric', month: 'short' });
  };

  return (
    <AppLayout>
      <div className="container max-w-6xl py-4 md:py-8">
      <div className="flex h-[calc(100dvh-72px-7rem)] overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-soft md:h-[calc(100dvh-72px-4rem)]">
        {/* Conversations List */}
        <div className={cn('w-full md:w-80 lg:w-[22rem] border-r border-border/70 bg-background/40 flex flex-col', selectedUserId && 'hidden md:flex')}>
          <div className="p-5 border-b border-border/70">
            <h1 className="mb-4 font-heading text-3xl leading-tight text-primary">Messages</h1>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input aria-label="Rechercher une conversation" placeholder="Rechercher..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="h-11 rounded-full bg-card pl-10" />
            </div>
          </div>

          <ScrollArea className="flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-accent" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-4">
                <EmptyState icon={MessageCircle} title="Aucun message" description="Parcourez les offres pour démarrer une conversation." />
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.user_id}
                    onClick={() => setSelectedUserId(conv.user_id)}
                    className={cn(
                      'flex w-full items-start gap-3 border-l-2 border-transparent p-4 text-left transition-colors hover:bg-secondary/50',
                      selectedUserId === conv.user_id && 'border-accent bg-secondary/70'
                    )}
                  >
                    <Avatar>
                      <AvatarImage src={conv.profile_image || ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(conv.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium truncate">{conv.company_name || conv.full_name}</span>
                        {conv.verified && <VerifiedBadge size="sm" />}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{conv.last_message}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-muted-foreground mb-1">{formatTime(conv.last_time)}</p>
                      {conv.unread > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-accent text-accent-foreground">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Chat View */}
        <div className={cn('flex-1 flex flex-col', !selectedUserId && 'hidden md:flex')}>
          {selectedConv ? (
            <>
              <div className="flex items-center gap-3 border-b border-border/70 bg-background/40 px-5 py-4">
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Retour aux conversations" onClick={() => setSelectedUserId(null)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <Avatar>
                  <AvatarImage src={selectedConv.profile_image || ''} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getInitials(selectedConv.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-xl leading-tight text-primary">{selectedConv.company_name || selectedConv.full_name}</h2>
                    {selectedConv.verified && <VerifiedBadge size="sm" />}
                  </div>
                </div>
              </div>

              <ScrollArea className="flex-1 p-4 md:p-6">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className={cn('flex', msg.sender_id === user?.id ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[80%] px-4 py-2.5', msg.sender_id === user?.id ? 'chat-bubble-sent' : 'chat-bubble-received')}>
                        {msg.attachment_url && msg.attachment_type === 'image' && (
                          <img src={msg.attachment_url} alt="Image" className="rounded-lg max-w-full mb-2" loading="lazy" />
                        )}
                        {(!msg.attachment_url || msg.message_text !== '📷 Image') && (
                          <p className="text-sm">{msg.message_text}</p>
                        )}
                        <p className={cn('text-[10px] mt-1', msg.sender_id === user?.id ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="border-t border-border/70 bg-background/40 p-4">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" aria-label="Envoyer une image" onClick={() => fileInputRef.current?.click()} disabled={isSending}>
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageSend} className="hidden" />
                  <Input
                    placeholder="Écrire un message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    className="h-11 flex-1 rounded-full bg-card"
                    disabled={isSending}
                  />
                  <Button variant="gold" size="icon" aria-label="Envoyer le message" onClick={handleSend} disabled={isSending || !newMessage.trim()}>
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState icon={MessageCircle} title="Sélectionnez une conversation" description="Choisissez une conversation ou parcourez les offres pour en démarrer une." />
            </div>
          )}
        </div>
      </div>
      </div>
    </AppLayout>
  );
}
