import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/integrations/supabase/client';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Camera, Loader2, Save, MapPin, Building2, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface ExtendedProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  phone_number?: string;
  country?: string;
  city?: string;
  status: string;
  profile_image?: string;
  company_name?: string;
  company_description?: string;
  years_experience?: number;
  whatsapp_enabled?: boolean;
  latitude?: number;
  longitude?: number;
  created_at: string;
}

export default function Profile() {
  const { profile, userRole, isVerifiedSupplier, isSupplier, refreshProfile, user } = useAuth();
  const { t } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [extendedProfile, setExtendedProfile] = useState<ExtendedProfile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    phone_number: '',
    country: '',
    city: '',
    company_name: '',
    company_description: '',
    years_experience: 0,
    whatsapp_enabled: false,
  });

  // Fetch extended profile data
  useEffect(() => {
    const fetchExtendedProfile = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data && !error) {
        setExtendedProfile(data as ExtendedProfile);
        setFormData({
          full_name: data.full_name || '',
          phone: data.phone || '',
          phone_number: data.phone_number || '',
          country: data.country || '',
          city: data.city || '',
          company_name: data.company_name || '',
          company_description: data.company_description || '',
          years_experience: data.years_experience || 0,
          whatsapp_enabled: data.whatsapp_enabled || false,
        });
      }
    };

    fetchExtendedProfile();
  }, [user]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ profile_image: publicUrl })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      await refreshProfile();
      toast.success('Profile photo updated!');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const { error } = await supabase
            .from('profiles')
            .update({ latitude, longitude })
            .eq('id', profile?.id);

          if (error) throw error;
          
          toast.success('Location saved successfully');
          await refreshProfile();
        } catch (error) {
          console.error('Error saving location:', error);
          toast.error('Failed to save location');
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        toast.error('Unable to get your location');
        console.error('Geolocation error:', error);
      }
    );
  };

  const handleSave = async () => {
    if (!profile) return;
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          phone_number: formData.phone_number,
          country: formData.country,
          city: formData.city,
          company_name: formData.company_name,
          company_description: formData.company_description,
          years_experience: formData.years_experience,
          whatsapp_enabled: formData.whatsapp_enabled,
        })
        .eq('id', profile.id);

      if (error) throw error;

      await refreshProfile();
      setIsEditing(false);
      toast.success('Profile updated!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const memberSince = extendedProfile?.created_at
    ? formatDistanceToNow(new Date(extendedProfile.created_at), { addSuffix: true })
    : '';

  return (
    <AppLayout>
      <div className="container py-6 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">{t('profile.title')}</h1>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile?.profile_image || ''} />
                  <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                    {profile?.full_name ? getInitials(profile.full_name) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-lg hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <h2 className="text-xl font-semibold">
                    {extendedProfile?.company_name || profile?.full_name}
                  </h2>
                  {isVerifiedSupplier && <VerifiedBadge size="sm" />}
                </div>
                <p className="text-muted-foreground">{profile?.email}</p>
                <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
                  <Badge variant="outline" className="capitalize">
                    {userRole?.role || 'User'}
                  </Badge>
                  {profile?.status && <StatusBadge status={profile.status} />}
                </div>

                {/* Member stats */}
                <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-sm text-muted-foreground">
                  {(extendedProfile?.city || extendedProfile?.country) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {extendedProfile.city}{extendedProfile.city && extendedProfile.country ? ', ' : ''}{extendedProfile.country}
                    </span>
                  )}
                  {extendedProfile?.years_experience ? (
                    <span className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {extendedProfile.years_experience} years exp.
                    </span>
                  ) : null}
                  {memberSince && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Joined {memberSince}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your profile details</CardDescription>
            </div>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                Edit
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={isEditing ? formData.full_name : extendedProfile?.full_name || ''}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={profile?.email}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={isEditing ? formData.phone : extendedProfile?.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <Input
                  id="whatsapp"
                  value={isEditing ? formData.phone_number : extendedProfile?.phone_number || ''}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  disabled={!isEditing}
                  placeholder="WhatsApp number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={isEditing ? formData.city : extendedProfile?.city || ''}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  disabled={!isEditing}
                  placeholder="City"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={isEditing ? formData.country : extendedProfile?.country || ''}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={isLoading} variant="gold">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Company Information (for Suppliers) */}
        {isSupplier && (
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('profile.companyInfo')}</CardTitle>
                <CardDescription>Your business details visible to buyers</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">{t('profile.companyName')}</Label>
                <Input
                  id="companyName"
                  value={isEditing ? formData.company_name : extendedProfile?.company_name || ''}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Enter company name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyDescription">{t('profile.companyDescription')}</Label>
                <Textarea
                  id="companyDescription"
                  value={isEditing ? formData.company_description : extendedProfile?.company_description || ''}
                  onChange={(e) => setFormData({ ...formData, company_description: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Describe your business..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearsExp">{t('profile.yearsExperience')}</Label>
                <Input
                  id="yearsExp"
                  type="number"
                  min={0}
                  value={isEditing ? formData.years_experience : extendedProfile?.years_experience || 0}
                  onChange={(e) => setFormData({ ...formData, years_experience: parseInt(e.target.value) || 0 })}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {t('profile.location')}
            </CardTitle>
            <CardDescription>Your GPS location helps buyers find nearby suppliers</CardDescription>
          </CardHeader>
          <CardContent>
            {extendedProfile?.latitude && extendedProfile?.longitude ? (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Location saved</p>
                <p className="text-xs font-mono">
                  Lat: {extendedProfile.latitude.toFixed(4)}, Lng: {extendedProfile.longitude.toFixed(4)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mb-4">No location saved yet</p>
            )}
            <Button
              variant="outline"
              onClick={handleGetLocation}
              disabled={isLocating}
              className="mt-3"
            >
              {isLocating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Getting location...
                </>
              ) : (
                <>
                  <MapPin className="mr-2 h-4 w-4" />
                  {extendedProfile?.latitude ? 'Update Location' : 'Save My Location'}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
