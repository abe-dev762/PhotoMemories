import FileUploader from '@/components/fileUploader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import avatar from '@/assets/default-avatar.png';
import type { FileEntry, UserProfile } from '@/types';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createUserProfile, updateUserProfile } from '@/firebaseDb/userService';
import { updateUserOnPosts } from '@/firebaseDb/postService';

const EditProfile: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { id, userId, userBio, displayName, photoURL } = location.state || {};

  const [data, setData] = React.useState<UserProfile>({
    userId: userId || '',
    userBio: userBio || '',
    displayName: displayName || '',
    photoURL: photoURL || ''
  });

  const [fileEntry, setFileEntry] = React.useState<FileEntry>({ files: [] });
  const [saving, setSaving] = React.useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (id) {
        await updateUserProfile(id, data);
      } else {
        await createUserProfile(data);
      }

      // 🔄 Update all posts with the new profile info
      if (data.userId) {
        await updateUserOnPosts(data.userId);
      }

      navigate('/profile');
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setSaving(false);
    }
  };

  React.useEffect(() => {
    if (fileEntry.files.length > 0) {
      setData(prev => ({
        ...prev,
        photoURL: fileEntry.files[0].cdnUrl || ''
      }));
    }
  }, [fileEntry]);

  return (
    <Layout>
      <div className="flex justify-center items-center px-4">
        <div className="border w-full sm:w-[50vw] p-4 sm:p-8">
          <h3 className="bg-slate-800 text-lg text-center text-white p-2 rounded">
            Edit Profile
          </h3>
          <form onSubmit={handleUpdateProfile} className="mt-6 space-y-6">
            {/* Profile Picture */}
            <div className="flex flex-col items-center">
              <Label className="mb-4" htmlFor="profilePicture">
                Profile Picture
              </Label>
              <img
                className="w-28 h-28 rounded-full border-2 border-zinc-600 object-cover"
                alt="avatar"
                src={
                  fileEntry.files.length > 0
                    ? fileEntry.files[0].cdnUrl!
                    : data.photoURL || avatar
                }
                onError={e => {
                  e.currentTarget.src = avatar;
                }}
              />
              <div className="mt-4">
                <FileUploader fileEntry={fileEntry} onChange={setFileEntry} preview={false} />
              </div>
            </div>

            {/* Display Name */}
            <div>
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                placeholder="Enter your username"
                value={data.displayName}
                onChange={e =>
                  setData(prev => ({ ...prev, displayName: e.target.value }))
                }
              />
            </div>

            {/* Bio */}
            <div>
              <Label htmlFor="userBio">Profile Bio</Label>
              <Textarea
                id="userBio"
                placeholder="Tell the world about yourself"
                value={data.userBio}
                onChange={e =>
                  setData(prev => ({ ...prev, userBio: e.target.value }))
                }
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button type="submit" className="w-full sm:w-32" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                variant="destructive"
                className="w-full sm:w-32"
                type="button"
                onClick={() => navigate('/profile')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default EditProfile;