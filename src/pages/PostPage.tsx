import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from '../../convex/_generated/api';
import { FaArrowLeft } from "react-icons/fa";
import PostCard from "../components/PostCard";
import "../styles/PostPage.css"
//import type { Id } from "../../convex/_generated/dataModel";


const PostPage = () => {

  const { postId } = useParams();
  const navigate = useNavigate();

  const post = useQuery(api.post.getPost, { id: postId });

  if (!post) {
    return <div className="post-page loading">
      <div className="container">
        Loading...
      </div>
    </div>
  }

  return <div className="post-page">
    <div className="container">
      <div className="post-header">
        <div className="back-link"
          onClick={() => navigate(-1)}
          style={{ cursor: 'pointer' }}
        > <FaArrowLeft /> Back
        </div>
      </div>
      <PostCard post={post} showsubreddit={true} expandedView={true} />
    </div>
  </div>
}


export default PostPage;
