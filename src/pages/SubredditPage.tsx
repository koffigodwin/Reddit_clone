import "../styles/SubredditPage.css"
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useParams } from "react-router-dom";
import PostCard from "../components/PostCard";


const SubredditPage = () => {
  const {subredditName} = useParams();
  const subreddits = useQuery(api.subreddits.get, {name: subredditName || ""});
  console.log(subreddits);
  if (subreddits === undefined)return <p>Loading...</p>
  if (!subreddits) {
    return (
      <div className="content-container">
        <div className="not-found">
          <h1>Subreddit not found</h1>
          <p>The subreddit r/{subredditName} does not exist.</p>
        </div> 
      </div>
    )
  }
  return (
    <div className="content-container">
      <div className="subreddit-banner">
        <h1>r/{subredditName}</h1>
        {subreddits.description && <p>{subreddits.description}</p>}
      </div>
      <div className="posts-container">
        {subreddits.posts?.lenght === 0 ? (
          <div className="no-posts">
          <h2>No posts yet</h2>
        </div>
        ): (subreddits.posts?.map((post) =>  <PostCard key={post._id} post={post} />)
        )
      }
      </div>
    </div>
  )
}

export default SubredditPage;
