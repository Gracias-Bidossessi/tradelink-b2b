import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  HelpCircle, 
  UserPlus, 
  ShieldCheck, 
  Search, 
  MessageSquare, 
  Handshake,
  CreditCard,
  MapPin,
  Bell,
  Users
} from 'lucide-react';

const howItWorks = [
  {
    icon: UserPlus,
    title: 'Create Your Account',
    description: 'Sign up as a Buyer or Supplier. Fill in your company details and wait for admin approval.',
  },
  {
    icon: ShieldCheck,
    title: 'Get Verified (Suppliers)',
    description: 'Suppliers undergo verification to earn the Verified badge, building trust with buyers.',
  },
  {
    icon: Search,
    title: 'Browse the Marketplace',
    description: 'Buyers can browse supplier offers. Suppliers can view buyer requests.',
  },
  {
    icon: MessageSquare,
    title: 'Connect & Communicate',
    description: 'Use our secure messaging system to negotiate and discuss deals.',
  },
  {
    icon: Handshake,
    title: 'Close Deals',
    description: 'Admin facilitates matching and deal finalization with commission tracking.',
  },
  {
    icon: CreditCard,
    title: 'Complete Payment',
    description: 'Finalize transactions through our secure payment system (coming soon).',
  },
];

const faqItems = [
  {
    question: 'How do I register on TRADELINK?',
    answer: 'Click the "Get Started" button on the homepage or navigate to the Register page. Fill in your details, select your role (Buyer or Supplier), and submit. An admin will review and approve your account.',
  },
  {
    question: 'How long does account approval take?',
    answer: 'Account approval typically takes 24-48 hours. You will receive a notification once your account is approved.',
  },
  {
    question: 'What does "Verified Supplier" mean?',
    answer: 'A Verified Supplier has passed our verification process, confirming their business legitimacy, product quality, and reliability. Verified suppliers display a green badge on their profile.',
  },
  {
    question: 'How do I create a buyer request?',
    answer: 'Go to your Dashboard and click "Create Request". Specify the product type, quantity, budget, and any other requirements. Verified suppliers will be able to view and respond to your request.',
  },
  {
    question: 'How do I list my products as a supplier?',
    answer: 'Navigate to your Dashboard and click "Create Offer". Add product details, images, pricing, and capacity. Once verified, your offers will be visible to approved buyers.',
  },
  {
    question: 'How does matching work?',
    answer: 'Our admin team reviews buyer requests and supplier offers to facilitate optimal matches. You will be notified when a match is made, and you can then communicate directly with your matched partner.',
  },
  {
    question: 'Is there a commission fee?',
    answer: 'Yes, TRADELINK charges a small commission on completed deals. The exact percentage varies based on deal size and will be clearly communicated before deal finalization.',
  },
  {
    question: 'How do I contact support?',
    answer: 'You can reach our support team through the Messages section or email us directly at support@tradelink.africa.',
  },
  {
    question: 'Can I use TRADELINK on mobile?',
    answer: 'Yes! TRADELINK is fully optimized for mobile devices. You can access all features through your mobile browser, and our Android app will be available soon.',
  },
  {
    question: 'What countries are supported?',
    answer: 'We operate across multiple countries including Benin, Ghana, Nigeria, Senegal, Ivory Coast, Kenya, Tanzania, South Africa, and many more. We are continuously expanding our international reach to connect traders globally.',
  },
];

export default function Help() {
  const { t } = useTheme();

  return (
    <AppLayout>
      <div className="container py-6 max-w-4xl">
        <div className="text-center mb-8">
          <HelpCircle className="h-12 w-12 text-accent mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">{t('help.title')}</h1>
          <p className="text-muted-foreground">Everything you need to know about using TRADELINK</p>
        </div>

        {/* How It Works */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{t('help.howItWorks')}</CardTitle>
            <CardDescription>A step-by-step guide to using TRADELINK</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {howItWorks.map((step, index) => (
                <div key={index} className="flex flex-col items-center text-center p-4 rounded-lg border bg-card">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-3">
                    <step.icon className="h-6 w-6 text-accent" />
                  </div>
                  <div className="text-sm font-semibold text-muted-foreground mb-1">
                    Step {index + 1}
                  </div>
                  <h3 className="font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* User Roles */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Roles
            </CardTitle>
            <CardDescription>Understanding the different user types on TRADELINK</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg border bg-primary/5">
              <h3 className="font-semibold mb-2">👤 Buyer</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create and manage buyer requests</li>
                <li>• Browse verified supplier offers</li>
                <li>• Message matched suppliers</li>
                <li>• Track deals and orders</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border bg-accent/5">
              <h3 className="font-semibold mb-2">🏭 Supplier</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create and manage product offers</li>
                <li>• Get verified to appear publicly</li>
                <li>• View and respond to buyer requests</li>
                <li>• Communicate with matched buyers</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border bg-success/5">
              <h3 className="font-semibold mb-2">👑 Admin</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Approve and manage users</li>
                <li>• Verify suppliers</li>
                <li>• Facilitate matching</li>
                <li>• Track deals and commissions</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card>
          <CardHeader>
            <CardTitle>{t('help.faq')}</CardTitle>
            <CardDescription>Frequently asked questions</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
