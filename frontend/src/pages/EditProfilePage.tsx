import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Camera } from 'lucide-react';
import { Card, Button, Input } from '@/components';
import { useAuth } from '@/hooks';
import { authApi } from '@/utils/api';

export function EditProfilePage() {
  const { rider, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    national_id: '',
    motorbike_brand: '',
    motorbike_model: '',
    motorbike_plate: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    profile_photo_url: '',
  });

  useEffect(() => {
    if (rider) {
      setFormData({
        full_name: rider.full_name || '',
        email: rider.email || '',
        national_id: rider.national_id || '',
        motorbike_brand: rider.motorbike_brand || '',
        motorbike_model: rider.motorbike_model || '',
        motorbike_plate: rider.motorbike_plate || '',
        emergency_contact_name: rider.emergency_contact_name || '',
        emergency_contact_phone: rider.emergency_contact_phone || '',
        profile_photo_url: rider.profile_photo_url || '',
      });
    }
  }, [rider]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updateData: Record<string, string | undefined> = {};
      if (formData.full_name) updateData.full_name = formData.full_name;
      updateData.email = formData.email || undefined;
      updateData.national_id = formData.national_id || undefined;
      updateData.motorbike_brand = formData.motorbike_brand || undefined;
      updateData.motorbike_model = formData.motorbike_model || undefined;
      updateData.motorbike_plate = formData.motorbike_plate || undefined;
      updateData.emergency_contact_name = formData.emergency_contact_name || undefined;
      updateData.emergency_contact_phone = formData.emergency_contact_phone || undefined;
      updateData.profile_photo_url = formData.profile_photo_url || undefined;

      await authApi.updateProfile(updateData as Parameters<typeof authApi.updateProfile>[0]);
      await refreshProfile();
      navigate('/profile');
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="text-center">
          <div className="flex justify-center mb-4">
            {formData.profile_photo_url ? (
              <img
                src={formData.profile_photo_url}
                alt={formData.full_name}
                className="w-24 h-24 rounded-full border-4 border-primary-100 object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center border-4 border-primary-50">
                <User className="w-12 h-12 text-primary-600" />
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center justify-center gap-2">
              <Camera className="w-4 h-4" />
              Profile Photo URL
            </label>
            <Input
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={formData.profile_photo_url}
              onChange={(e) => setFormData({ ...formData, profile_photo_url: e.target.value })}
            />
            <p className="text-xs text-gray-500">
              Enter the URL of your profile photo
            </p>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Personal Information</h3>
          <div className="space-y-4">
            <Input
              label="Full Name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              required
            />
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="ID Number"
              value={formData.national_id}
              onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
            />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Motorbike Information</h3>
          <div className="space-y-4">
            <Input
              label="Brand"
              value={formData.motorbike_brand}
              onChange={(e) => setFormData({ ...formData, motorbike_brand: e.target.value })}
            />
            <Input
              label="Model"
              value={formData.motorbike_model}
              onChange={(e) => setFormData({ ...formData, motorbike_model: e.target.value })}
            />
            <Input
              label="Plate Number"
              value={formData.motorbike_plate}
              onChange={(e) => setFormData({ ...formData, motorbike_plate: e.target.value })}
            />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Emergency Contact</h3>
          <div className="space-y-4">
            <Input
              label="Contact Name"
              value={formData.emergency_contact_name}
              onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
            />
            <Input
              label="Contact Phone"
              value={formData.emergency_contact_phone}
              onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
            />
          </div>
        </Card>

        <Button type="submit" isLoading={loading} className="w-full">
          Save Changes
        </Button>
      </form>
    </div>
  );
}