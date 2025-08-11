import React, { useState } from 'react';
import Layout from '@/components/ui/layout';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import FileUploader from '@/components/fileUploader';
import { useUserAuth } from '@/context/UserAuthContext';
import type { FileEntry, PhotoMeta, Post } from '@/types';
import { createPost } from '@/firebaseDb/postService';
import { useNavigate } from 'react-router-dom';

const CreatePost: React.FC = () => {
  const { user } = useUserAuth();
  const navigate = useNavigate();
  
  const [fileEntry, setFileEntry] = useState<FileEntry>({ files: [] });
  const [caption, setCaption] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!user) {
      console.warn("No user found. Please log in to post.");
      navigate("/login");
      return;
    }

    if (fileEntry.files.length === 0) {
      console.warn("No files selected, please select at least one photo");
      return;
    }

    const photoMeta: PhotoMeta[] = fileEntry.files.map((file) => ({
      cdnUrl: file.cdnUrl ?? "",
      uuid: file.uuid ?? "",
    }));

    try {

      await createPost({
        caption,
        photos: photoMeta,
        username: user?.displayName ?? "Guest user",
        photoURL: user?.photoURL ?? ""
       });
      navigate("/");
    } catch (err) {
      console.error("Error creating post:", err);
    }

    // Reset form
    setCaption('');
    setFileEntry({ files: [] });
  };

  return (
    <Layout>
      <div className="flex justify-center items-center">
        <div className="border w-[50vw] pl-[4vw]">
          <h3 className="bg-slate-800 text-lg text-center text-white p-2 px-4">
            Post Your Memories
          </h3>
          <div className="p-8">
            <form onSubmit={handleSubmit}>
              <div className="flex flex-col">
                <Label className="mb-4" htmlFor="caption">
                  Photo Caption
                </Label>
                <Textarea
                  className="mb-8"
                  id="caption"
                  placeholder="What's your photo's story?"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
                <div className="flex flex-col mx-auto">
                  <Label className="mb-4 pr-2" htmlFor="photo">
                    Photos
                  </Label>
                </div>
                <div className="flex flex-col justify-center items-center">
                  <FileUploader
                    fileEntry={fileEntry}
                    onChange={setFileEntry}
                    preview={true}
                  />
                  <Button
                    className="mt-8 w-32"
                    type="submit"
                    disabled={!user || fileEntry.files.length === 0}
                  >
                    Post
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreatePost;