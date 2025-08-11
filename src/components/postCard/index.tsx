import { useUserAuth } from '@/context/UserAuthContext';
import type { DocumentResponse } from '@/types';
import * as React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import defaultAvatar from '@/assets/default-avatar.png';
import { HeartIcon, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { updateLikesOnPost } from '@/firebaseDb/postService';

interface IPostCard {
  data: DocumentResponse;
}

const PostCard: React.FC<IPostCard> = ({ data }) => {
  const { user } = useUserAuth();
  const isLikedByUser = user?.uid ? data.userLikes.includes(user.uid) : false;

  const [likesInfo, setLikesInfo] = React.useState({
    likes: data.likes,
    isLike: isLikedByUser
  });

  const updateLike = async (isVal: boolean) => {
    const updatedLikes = isVal ? likesInfo.likes + 1 : likesInfo.likes - 1;
    const updatedUserLikes = isVal
      ? [...data.userLikes, user!.uid]
      : data.userLikes.filter(uid => uid !== user!.uid);

    setLikesInfo({ likes: updatedLikes, isLike: isVal });

    data.userLikes = updatedUserLikes;

    await updateLikesOnPost(data.id, updatedUserLikes, updatedLikes);
  };

  return (
    <Card className="mb-6 w-full max-w-lg mx-auto">
      <CardHeader className="flex flex-col p-3">
        <CardTitle className="flex items-center">
          <img
            src={data.photoURL || defaultAvatar}
            alt={data.username || 'Guest User'}
            className="w-10 h-10 border-2 border-slate-500 object-cover rounded-full mr-2"
          />
          <span className="truncate">{data.username || 'Guest User'}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {data.photos?.[0]?.cdnUrl && (
          <img
            src={data.photos[0].cdnUrl}
            alt={data.caption || 'Post image'}
            className="w-full object-cover max-h-[500px]"
          />
        )}
      </CardContent>

      <CardFooter className="flex flex-col p-3">
        <div className="flex justify-between w-full mb-3">
          <HeartIcon
            className={cn(
              'mr-3 cursor-pointer',
              likesInfo.isLike ? 'fill-red-500 stroke-red-500' : 'fill-none'
            )}
            onClick={() => updateLike(!likesInfo.isLike)}
          />
          <MessageCircle className="mr-3" />
        </div>
        <div className="w-full text-sm">{likesInfo.likes} Likes</div>
        <div className="w-full text-sm break-words">
          <span className="font-semibold">{data.username || 'Guest User'}</span>: {data.caption}
        </div>
      </CardFooter>
    </Card>
  );
};

export default PostCard;