import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const BASE_URL =
  "https://6c92099a-580b-4df5-a8a8-e288aa95db2b-00-2n3e9194lumds.pike.replit.dev";

export const savePost = createAsyncThunk(
  "posts/savePost",
  async (postContent) => {
    const token = localStorage.getItem("authToken"); //3jsdk32j.sdfjskd2j34
    const decode = jwtDecode(token); // {id: 2, email: john@mail.com,name: John}
    const userId = decode.id;

    const data = {
      title: "",
      content: postContent,
      user_id: userId,
    };

    const response = await axios.post(`${BASE_URL}/posts`, data);
    return response.data; //WILL BE action.payload = {id:3, content:'A post from my website', userId:5}
  }
);

export const fetchPostsByUser = createAsyncThunk(
  "posts/fetchPostsByUser",
  async (userId) => {
    const response = await fetch(`${BASE_URL}/posts/user/${userId}`);
    return response.json();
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
