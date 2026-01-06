import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/storage";
import { db, storage } from "../../firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

// const BASE_URL =
//   "https://6c92099a-580b-4df5-a8a8-e288aa95db2b-00-2n3e9194lumds.pike.replit.dev";

export const updatePost = createAsyncThunk(
  "posts/updatePost",
  async ({ userId, postId, newPostContent, newFile }) => {
    // Upload the new file to the storage if it exists and get its URL
    try {
      let newImageUrl;
      if (newFile) {
        const imageRef = ref(storage, `posts/${newFile.name}`);
        const reponse = await uploadBytes(imageRef, newFile);
        newImageUrl = await getDownloadURL(reponse.ref);
      }
      // Reference to the existing post
      const postRef = doc(db, `users/${userId}/posts/${postId}`);
      // Get the current post data
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const postData = postSnap.data();
        // Update the post content and image URL
        const updatedData = {
          ...postData,
          content: newPostContent || postData.content,
          imageUrl: newImageUrl || postData.imageUrl,
        };
        // Update the existing document in Firestore
        await updateDoc(postRef, updatedData);
        // Return the post with update data
        const updatedPost = { id: postId, ...updatedData };
        return updatedPost;
      } else {
        throw new Error("Post doest not exist");
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
);

export const savePost = createAsyncThunk(
  "posts/savePost",
  async ({ userId, postContent, file }) => {
    try {
      const imageRef = ref(storage, `posts/${file.name}`);
      const response = await uploadBytes(imageRef, file);
      const imageUrl = await getDownloadUrl(response.ref);
      const postsRef = collection(db, `users/${userId}/posts`);
      const newPostRef = doc(postsRef);
      await setDoc(newPostRef, { content: postContent, likes: [], imageUrl });
      const newPost = await getDoc(newPostRef);

      const post = {
        id: newPost.id,
        ...newPost.data(),
      };

      return post;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
);

// export const savePost = createAsyncThunk(
//   "posts/savePost",
//   async ({ userId, postContent, file }) => {
//     // Upload picture to firebase storage
//     const imageRef = ref(storage, `posts/${file.name}`); // C:/posts/1.png
//     const response = await uploadBytes(imageRef, file); // uploaded
//     const imageUrl = await getDownloadURL(response.ref); // https://upload.wikimedia.org/wikipedia/commons/8/89/Tomato_je.jpg

//     // Adding to database
//     const postsRef = collection(db, `users/${userId}/posts`);
//     const newPostRef = doc(postsRef);
//     await setDoc(newPostRef, { content: postContent, likes: [], imageUrl });

//     const newPost = await getDoc(newPostRef);
//     const post = {
//       id: newPost.id,
//       ...newPost.data(),
//     };
//     return post;
//   }
// );

export const fetchPostsByUser = createAsyncThunk(
  "posts/fetchPostsByUser",
  async (userId) => {
    const postsRef = collection(db, `users/${userId}/posts`);
    const querySnapshot = await getDocs(postsRef);
    const docs = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return docs;
    /*
  [
    {id: , content:''}  
  ]
    [
      {
      id: ''
      time: ()=>{}
      data: ()=>{} // {content:'Hello from firebase!'}
      }
    ]
    */
  }
);

const postsSlice = createSlice({
  name: "posts",
  initialState: { posts: [], loading: true },
  reducers: {}, // Synchronous = Immediate!
  // Asynchronous = Takes time
  extraReducers: (builder) => {
    builder.addCase(fetchPostsByUser.fulfilled, (state, action) => {
      state.loading = false;
      state.posts = action.payload; // [{id:1, content:'Hello World'},{...}]
    }),
      builder.addCase(savePost.fulfilled, (state, action) => {
        // action.payload = {id:3, content:'A post from my website', userId:5}
        state.posts = [action.payload, ...state.posts];
        /* posts = 
      [
      {id:3, content:'A post from my website', userId:5},
      {id:3, content:'A post from my website', userId:5},
      {id:3, content:'A post from my website', userId:5}
      ]
      */
      });
  },
});
export default postsSlice.reducer;
