import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Createdropdownmodal from "./Createdropdownmodal";
import "../styles/Createdropdown.css"
import { FaPlus } from "react-icons/fa";

interface CreatedropdownProps {
    isOpen: boolean,
    onClose: () => void
}

const CreateDropdown = ({ isOpen, onClose }: CreatedropdownProps) => {
    const [iscommunityOpen, setIsCommunityOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const subredditMatch = location.pathname.match(/^\/r\/([^/]+)\/?/);
    const currentSubreddit = subredditMatch ? subredditMatch[1] : null;

    if (!isOpen) return null;

    const handleCreatePost = () => {
        if (currentSubreddit) {
            navigate(`/r/${currentSubreddit}/submit`);
            onClose();
        }
    }
    const handleCreateCommunity = () => {
        setIsCommunityOpen(true);
    }

    return <>
        <div className="modal-overlay" onClick={onClose}>  </div>
            <div className="create-dropdown">
                <div className="dropdown-header">
                    <h3>Create</h3>
                </div>
                <div className="dropdown-options">
                    {currentSubreddit && (
                        <button className="dropdown-option" onClick={handleCreatePost}>
                            <div className="option-icon">
                                <FaPlus />
                            </div>
                            <div className="option-content">
                                <span className="option-title">Post</span>
                                <span className="option-description">Share to r/{currentSubreddit}</span>
                            </div>
                        </button>
                    )}
                    <button className="dropdown-option" onClick={handleCreateCommunity}>
                        <div className="option-icon">
                            <FaPlus />
                        </div>
                        <div className="option-content">
                            <span className="option-title">community</span>
                            <span className="option-description">Create a new community</span>
                        </div>
                    </button>
                </div>
            </div>
        {iscommunityOpen &&
            <Createdropdownmodal isopen={iscommunityOpen}
                onclose={() => {
                    setIsCommunityOpen(false);
                    onClose();
                }}

            />
        }
    </>
}
export default CreateDropdown;