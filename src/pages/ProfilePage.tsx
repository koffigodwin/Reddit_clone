import { useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import PostCard from "../components/PostCard";
import "../styles/ProfilePage.css"

const ProfilePage = () => {
  const {username } = useParams();
  const userPosts = useQuery(api.post.userPosts, { authorUserName: username || "" });

  if(userPosts === undefined){
    return <div className="content-container">
      <div className="profile-header">
        <h1>r/{username}</h1>
      </div>
      <div className="loading">Loading...</div>
    </div>
  }

  return <div className="content-container">
    <div className="profile-header">
      <h1>u/{username}</h1>
      <p style={{color: "#7c7c7c"}}> 0 posts</p>
    </div>
    <div className="posts-container">
      {userPosts.length === 0 ? (
        <div className="no-posts">
          <h2>No posts yet</h2>
        </div>
      ) : (
        userPosts.map((post) => <PostCard key={post._id} post={post} showsubreddit={true} />)
      )}
    </div>
  </div>
}

export default ProfilePage;
