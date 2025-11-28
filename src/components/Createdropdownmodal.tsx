import { useState } from "react"
import {useMutation} from "convex/react"
import { api } from "../../convex/_generated/api"
import "../styles/CreateCommunityModal.css"


interface CreatedropdownmodalProps {
    isopen : boolean;
    onclose: () => void
}

const Createdropdownmodal = ({isopen, onclose}: CreatedropdownmodalProps) => {

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [isloading, setIsloading] = useState(false)
  const [error, setError] = useState("");
  const createSubreddit = useMutation(api.subreddits.create);
  
  const handleSubmit = async (e: React.FormEvent) =>{
    e.preventDefault();
    setError("");
    if(name.length < 3 || name.length > 21){
      setError("Community name must be between 3 and 21 characters");
      return;
    }
    if(!/^[A-Za-z0-9_]+$/.test(name)){
      setError("Community name can only contain letters, numbers, and underscores");
      return;
    }
    setIsloading(true);
      await createSubreddit({ name, description })
     .then((result) =>{
      console.log(result);
      onclose();
     })
    .catch ((err) =>
      setError(`Failed to create community: ${err.data.message}`)) 
    .finally(() =>{
      setIsloading(false);
    })
  }
  if(!isopen) return null;

  return <>
    <div className="modal-overlay" onClick={onclose}/>
    <div className="modal-container">
      <div className="modal-header">
        <h2>Create a Community</h2>
        <button className="close-button" onClick={onclose}>
          &times;
        </button>
      </div>
      <form onSubmit={handleSubmit}>
         <div className="form-group">
          <label htmlFor="name">Name</label>
          <div className="input-prefix"></div>
            <input type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="community name"
            maxLength={21} 
            disabled={isloading}
            />
            <p className="input-help">
              Community names including capitalization cannot be changed.
            </p>
          
         </div>
         <div className="form-group">
          <label htmlFor="description">Description <span>(optinal)</span></label>
          <textarea value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          placeholder="Tell us about your community"
          maxLength={100}
          disabled={isloading}
          />
         </div>
          {error && <div className="error-message">{error}</div>}
          <div className="modal-folder">
            <button type="button" className="cancel" onClick={onclose}>Cancel</button>
            <button type="submit" className="create-button" disabled={isloading}>
              {isloading ? "Creating..." : "Create Community"}
            </button>
          </div>
      </form>
    </div>
  </>
}

export default Createdropdownmodal;
