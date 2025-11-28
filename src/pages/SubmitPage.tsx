import "../styles/SubmitPage.css";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useParams, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import { FaImage } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";

const SubmitPage = () => {
  const navigate = useNavigate();
  const { subredditName } = useParams();
  const subreddit = useQuery(api.subreddits.get, { name: subredditName || "" });

  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [selectImage, setSelectImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createPost = useMutation(api.post.create);
  const generateImageUrl = useMutation(api.images.ImageGeneratedUrl);

  const HandleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file?.size > 5 * 1024 * 1024) {
        alert("File size should be less than 5MB");
        return;
      }
      setSelectImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  const HandleRemoveImage = () => {
    setSelectImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !subreddit) {
      return;
    }
    try {
      setIsSubmitting(true);
       let imageUrl = undefined;

       if(selectImage) {
        const uploadUrl = await generateImageUrl();
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": selectImage.type },
          body: selectImage
        });
        if(!result.ok) throw new Error("Image upload failed");
        const {storageId} = await result.json();
        imageUrl = storageId;
       }
;


      await createPost({
        subject: subject,
        content: content,
        subredditId: subreddit._id,
        storage: imageUrl,
      });
      navigate(`/r/${subredditName}`);
    } catch (error) {
      console.log(error);
      alert("Failed to create post. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (subreddit === undefined) return <p>Loading...</p>;
  if (!subreddit) {
    return (
      <div className="content-container">
        <div className="not-found">
          <h1>Subreddit not found</h1>
          <p>The subreddit r/{subredditName} does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="content-container">
      <div className="submit-container">
        <h1>Create a post in r/{subredditName}</h1>
        <form className="submit-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Title"
            value={subject}
            className="submit-title"
            onChange={(e) => setSubject(e.target.value)}
            maxLength={100}
          />
          <div className="media-input-container">
            <label className="image-upload-label">
              <FaImage className="image-icon" />
              Upload Image
              <input
                type="file"
                accept="image/*"
                onChange={HandleImageUpload}
                style={{ display: "none" }}
              />
              
            </label>
              {imagePreview && (
                <div className="image-preview-container">
                  <img src={imagePreview} alt="Preview"  className="image-preview"/>
                  <button type="button" className="remove-image-button" onClick={HandleRemoveImage}>
                    <IoMdClose />
                  </button>
                </div>
              )}
          </div>
          <textarea
            placeholder="Text (optional)"
            value={content}
            className="submit-body"
            onChange={(e) => setContent(e.target.value)}
            maxLength={1000}
          />
          <div className="submit-actions">
            <button
              className="back-button"
              onClick={() => navigate(`/r/${subredditName}`)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={isSubmitting || !subject}
            >
              {isSubmitting ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitPage;
