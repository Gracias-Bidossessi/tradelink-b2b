import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { HeroSection } from '@/components/home/HeroSection';
import { PublicListings } from '@/components/home/PublicListings';
import { AdvantagesSection } from '@/components/home/AdvantagesSection';
import { PublicFooter, WhatsAppChannelSection } from '@/components/home/PublicFooter';

export default function Index() {
  return (
    <AppLayout hideNav>
      <HeroSection />
      <PublicListings />
      <AdvantagesSection />
      <WhatsAppChannelSection />
      <PublicFooter />
    </AppLayout>
  );
}
