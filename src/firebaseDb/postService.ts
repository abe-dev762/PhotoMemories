import { db } from "@/firebaseConfig";
import type { DocumentResponse, Post } from "@/types";
import { 
  addDoc, 
  collection, 
  deleteDoc, 
  doc, 
  getDoc, 
  getDocs, 
  orderBy, 
  query, 
  QuerySnapshot, 
  updateDoc, 
  where,
  CollectionReference,
  Timestamp
  } from "firebase/firestore";
  import type { UserProfile } from "@/types";
import { getAuth } from "firebase/auth";


const COLLECTION_NAME = "post";
const USERS_COLLECTION = "users";


export const createPost = async (postData: Omit<Post, "userId" | "date" | "likes" | "userLikes">) => {
  try {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if(!currentUser) {
      throw new Error("User not authenticated");
    }

    const newPost: Post = {
       userId: currentUser.uid, // must match request.auth.uid in rules
      username: postData.username || currentUser.displayName || "Guest User",
      photoURL: postData.photoURL || currentUser.photoURL || "",
      caption: postData.caption || "",
      photos: postData.photos || [],
      likes: 0,
      userLikes: [],
      date: new Date(), // or serverTimestamp()
    };

    await addDoc(collection(db, COLLECTION_NAME), newPost);
    console.log("Post created successfully:", newPost);
  } catch (error) {
    console.error("Error creating post", error);
    throw error;    
  }
};


export const getPosts = async () => { 
  try {
    const q = query(collection(db, COLLECTION_NAME), orderBy("date", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Post),
    }))
  } catch (error) {
    console.log(error);
    return [];
  }
    
};

export const getPostByUserId = async (userId: string): Promise<DocumentResponse[]> => {
  if (!userId) {
    console.warn("getPostByUserId called without a valid userId");
    return [];
  }

  try {
    const q = query(collection(db, COLLECTION_NAME), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Post)
    }));
  } catch (error) {
    console.error("Error fetching posts for user:", error);
    return [];
  }
};


export const getPost = (id: string) => {
    const docRef = doc(db, COLLECTION_NAME, id);
    return getDoc(docRef);
};

export const deletePost = (id: string) => {
    return deleteDoc(doc(db, COLLECTION_NAME, id));
};

export const updateLikesOnPost = (
  id: string, 
  userLikes: string[],
  likes: number
) => {
  const docRef = doc(db, COLLECTION_NAME, id);
  return updateDoc(docRef, {
    likes: likes,
    userLikes: userLikes,
  });
};



export const updateUserOnPosts = async (uid: string) => {
  if (!uid) {
    console.warn("updateUserOnPosts called without uid");
    return;
  }

  try {
    // 1️⃣ Get latest profile data for this user
    const userQuery = query(
      collection(db, USERS_COLLECTION),
      where("userId", "==", uid)
    );
    const userSnapshot = await getDocs(userQuery);

    if (userSnapshot.empty) {
      console.warn(`No user found for uid: ${uid}`);
      return;
    }

    const profileData = userSnapshot.docs[0].data();
    const username = profileData.displayName || "Guest User";
    const photoURL = profileData.photoURL || "";

    // 2️⃣ Get all posts owned by this user
    const postsQuery = query(
      collection(db, COLLECTION_NAME),
      where("userId", "==", uid)
    );
    const postSnapshot = await getDocs(postsQuery);

    if (postSnapshot.empty) {
      console.log(`No posts found for uid: ${uid}`);
      return;
    }

    // 3️⃣ Update only allowed fields
    const updates = postSnapshot.docs.map((postDoc) =>
      updateDoc(doc(db, COLLECTION_NAME, postDoc.id), {
        username,
        photoURL
      })
    );

    await Promise.all(updates);
    console.log(`✅ Updated ${updates.length} posts for user ${uid}`);
  } catch (error) {
    console.error("❌ Error updating user info on posts:", error);
  }
};