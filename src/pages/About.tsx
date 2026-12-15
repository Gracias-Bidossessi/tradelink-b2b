import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, Shield, Handshake, MapPin, Award } from 'lucide-react';

export default function About() {
  return (
    <AppLayout>
      <div className="container py-6 max-w-4xl">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Handshake className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold">TRADELINK</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connecter les acteurs du commerce africain et international
          </p>
        </div>

        {/* Mission Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-accent" />
              Notre mission
            </CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            <p className="text-muted-foreground leading-relaxed">
              TRADELINK est une plateforme de mise en relation commerciale qui connecte
              les acheteurs et les fournisseurs vérifiés de tous types de produits, en Afrique
              comme à l'international. Notre objectif : créer une place de marché sûre,
              transparente et efficace qui aide les entrepreneurs à développer leur activité.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Nous croyons à la confiance et à la vérification. Chaque fournisseur est examiné
              par notre équipe avant d'être publié. Ensemble, nous construisons un réseau
              commercial plus solide.
            </p>
          </CardContent>
        </Card>

        {/* Founder Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              Le fondateur
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold">
                LG
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">LOKO Bidossessi Gracias</h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Bénin
                  </Badge>
                  <Badge variant="outline">Négociant / Trader</Badge>
                </div>
                <p className="text-muted-foreground">
                  Entrepreneur béninois, il a créé TRADELINK pour répondre aux difficultés
                  rencontrées par les commerçants lorsqu'ils cherchent des partenaires fiables
                  pour acheter et vendre.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trust Message */}
        <Card className="mb-6 border-accent/50 bg-accent/5">
          <CardContent className="pt-6">
            <div className="text-center">
              <Shield className="h-10 w-10 text-accent mx-auto mb-3" />
              <h3 className="text-lg font-semibold mb-2">Notre engagement</h3>
              <p className="text-muted-foreground">
                « Nous nous engageons à construire une plateforme où chaque partenaire est
                vérifié et où chaque échange peut se développer en confiance. »
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Globe className="h-4 w-4" />
          Ouvert aux échanges nationaux et internationaux.
        </div>
      </div>
    </AppLayout>
  );
}
