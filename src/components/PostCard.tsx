import {FaRegCommentAlt, FaTrash, } from 'react-icons/fa';
import {Link, useNavigate} from 'react-router-dom'
import { useQuery, useMutation } from 'convex/react';
import {api} from '../../convex/_generated/api';
import { useUser } from '@clerk/clerk-react';
import type { Id }  from "../../convex/_generated/dataModel";
import '../styles/PostCard.css'
import React from 'react'

interface Post {
  _id: Id<"posts">,
  subject: string,
  body: string,
  _createTime: number,
  authorId: string,
  imageUrl?: string,
  author?: {
    username: string,
  }
  subreddit?: {
    name: string,
  }
}

interface PostCardProps {
  post: Post,
  showsubreddit?: boolean,
  expandedView?: boolean,
}
interface PostHeaderProps {
  author?: { username?: string },
  subreddit?: { name?: string },
  showsubreddit?: boolean,
  createTime: number,
}

interface PostContentProps {
  subject: string,
  body?: string,
  image?: string,
  expandedView?: boolean,
}
interface CommentSectionProps {
  postId : Id<"posts">,
  comment: any[],
  onSubmit : (content: string) => void,
  signedIn: boolean,
}

const PostHeader = ({ author, subreddit, showsubreddit, createTime }: PostHeaderProps) => {
  return (
    <div className="post-header">
      {author ? <Link to={`/u/${author.username}`}>u/{author.username}</Link>
        : <span className='post-author'>u/deleted</span>
      }
      {showsubreddit && subreddit &&
        <>
          <span className='post-dot'>-</span>
          <Link to={`/r/${subreddit.name}`} className='post-subreddit'>
            r/{subreddit.name}</Link>
        </>
      }
      <span className='post-dot'>-</span>
      <span className='post-timestamp'>
        {new Date(createTime).toLocaleString()}
      </span>
    </div>
  );

}

const PostContent = ({ subject, body, image, expandedView }: PostContentProps) => {
  return (
    <>
      {expandedView ?
        (<>
          <h1 className='post-title'>{subject}</h1>
          {image && <div className='post-image-container'>
            <img src={image} alt='post-content' className='post-image' />
          </div>}
          {body && <p className='post-body'>{body}</p>}
        </>
        ) : (
          <div className="preview-post">
            <div>
              <h2 className='post-title'>{subject}</h2>
              {body && <p className='post-body'>{body}</p>}
            </div>
            {image && <div className='post-image-container small-img'>
              <img src={image} alt='post-content' className='post-image' />
            </div>}
          </div>
        )}
    </>
  );
}

const PostCard = ({ post, showsubreddit= false, expandedView= false }: PostCardProps) => {

  const [showcontent, setShowcontent] = React.useState(expandedView);
  const navigate = useNavigate();
  const { user } = useUser();
  const ownedBycurrentUser = post?.author?.username === user?.username;

  const deletePost = useMutation(api.post.deletePost);

  const handleDelete = () => {
      if (window.confirm("Are you sure you want to delete this post?")) {
        deletePost({id: post._id});
        if(expandedView){
          navigate("/");
        }
      }
  }

  const handleComment = async () => {

  }
  const handleCommentSubmit = (content: string) => {

  }

  return <div className={`post-card ${expandedView ? 'expanded' : ''}`}>
    <div className="post-content">
      <PostHeader
        author={post.author}
        subreddit={post.subreddit}
        showsubreddit={showsubreddit}
        createTime={post._createTime}
      />
      <PostContent
        subject={post.subject}
        body={post.body}
        image={post.imageUrl}
        expandedView={expandedView}
      />
      <div className="post-actions">
        <button className='action-button' onClick={handleComment}>
          <FaRegCommentAlt />
          <span> 0 comment </span>
        </button>
        {ownedBycurrentUser && (
          <button className='action-button delete-button' onClick={handleDelete}>
            <FaTrash/>
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  </div>

}

export default PostCard;