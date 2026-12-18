import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { HeroSection } from '@/components/home/HeroSection';
import { TrustFilm } from '@/components/home/TrustFilm';
import { PublicListings } from '@/components/home/PublicListings';
import { AdvantagesSection } from '@/components/home/AdvantagesSection';
import { PublicFooter, WhatsAppChannelSection } from '@/components/home/PublicFooter';

export default function Index() {
  return (
    <AppLayout hideNav>
      <HeroSection />
      <TrustFilm />
      <PublicListings />
      <AdvantagesSection />
      <WhatsAppChannelSection />
      <PublicFooter />
    </AppLayout>
  );
}
