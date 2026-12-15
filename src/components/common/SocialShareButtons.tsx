import React from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Link2, MessageCircle } from 'lucide-react';

interface SocialShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  image?: string;
}

const PLATFORMS = [
  {
    name: 'WhatsApp',
    icon: () => <MessageCircle className="h-4 w-4" />,
    getUrl: (url: string, title: string) =>
      `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
    color: 'bg-[#25D366] hover:bg-[#20bd5a] text-white',
  },
  {
    name: 'Facebook',
    icon: () => <span className="font-bold text-sm">f</span>,
    getUrl: (url: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    color: 'bg-[#1877F2] hover:bg-[#1565d8] text-white',
  },
  {
    name: 'X (Twitter)',
    icon: () => <span className="font-bold text-sm">𝕏</span>,
    getUrl: (url: string, title: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    color: 'bg-[#000] hover:bg-[#222] text-white',
  },
  {
    name: 'LinkedIn',
    icon: () => <span className="font-bold text-sm">in</span>,
    getUrl: (url: string, title: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    color: 'bg-[#0A66C2] hover:bg-[#084e96] text-white',
  },
  {
    name: 'Telegram',
    icon: () => <span className="font-bold text-sm">✈</span>,
    getUrl: (url: string, title: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    color: 'bg-[#0088cc] hover:bg-[#006fa8] text-white',
  },
];

export function SocialShareButtons({ url, title, description, image }: SocialShareButtonsProps) {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Lien copié !');
    } catch {
      toast.error('Impossible de copier le lien');
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {PLATFORMS.map((p) => (
          <a
            key={p.name}
            href={p.getUrl(url, title)}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${p.color}`}
          >
            {p.icon()}
            {p.name}
          </a>
        ))}
      </div>
      <Button variant="outline" className="w-full" onClick={copyLink}>
        <Link2 className="h-4 w-4 mr-2" />
        Copier le lien
      </Button>
    </div>
  );
}
