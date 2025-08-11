import * as React from 'react';
import Layout from '@/components/ui/layout';
import { useUserAuth } from '@/context/UserAuthContext';
import type { DocumentResponse, Post } from '@/types';
import { getPostByUserId } from '@/firebaseDb/postService';
import { HeartIcon } from 'lucide-react';
import CircularProgress from '@mui/material/CircularProgress';

const MyPhotos: React.FC = () => {
  const { user } = useUserAuth();
  const [posts, setPosts] = React.useState<DocumentResponse[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user?.uid) return;

    const fetchPosts = async () => {
      setLoading(true);
      try {
        const fetchedPosts: DocumentResponse[] = await getPostByUserId(user.uid);
        setPosts(fetchedPosts);
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [user?.uid]);

  if (loading) {
    return (
      <div className="container mx-auto h-screen">
        <div className="flex flex-col justify-center items-center mt-[20vh]">
          <CircularProgress />
          <div className="text-lg mt-2">Loading</div>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="flex justify-center px-2 sm:px-4">
        <div className="border w-full max-w-6xl">
          <h3 className="bg-slate-800 text-white text-center text-lg p-2">
            My Photos
          </h3>
          <div className="p-4 sm:p-8">
            {posts.length === 0 ? (
              <p className="text-center text-gray-500">No posts found</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
                {posts.map((post) =>
                  post.photos?.map((photo, index) => (
                    <div
                      key={`${post.id}-${index}`}
                      className="border rounded-md relative overflow-hidden"
                    >
                      <div className="absolute inset-0 flex flex-col justify-center items-center bg-transparent hover:bg-slate-900 hover:opacity-70 transition-all duration-200 group">
                        <HeartIcon className="hidden group-hover:block fill-white" />
                        <div className="hidden group-hover:block text-white">
                          {post.likes} Likes
                        </div>
                      </div>
                      <img
                        className="w-full h-auto object-cover"
                        alt="post"
                        src={`${photo.cdnUrl}/-/progressive/yes/-/scale_crop/400x400/center/`}
                      />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MyPhotos;