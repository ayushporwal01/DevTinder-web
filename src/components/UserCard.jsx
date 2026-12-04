import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../utils/feedSlice";

const FALLBACK_PHOTO =
  "https://i.pinimg.com/1200x/65/f4/d9/65f4d91a400d893d02d1151c4616bba5.jpg";

const UserCard = ({ user, showActions = true, limitedAbout }) => {
  const { _id, firstName, lastName, photoURL, age, gender, about } = user;

  const dispatch = useDispatch();

  const handleSendRequest = async (status, userId) => {
    try {
      await axios.post(
        BASE_URL + "/request/send/" + status + "/" + userId,
        {},
        { withCredentials: true },
      );
      dispatch(removeUserFromFeed(userId));
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Your Name";

  return (
    <div className="card bg-base-300 border border-white/10 w-72 shadow-xl overflow-hidden">
      <figure>
        <img
          src={photoURL || FALLBACK_PHOTO}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_PHOTO) {
              e.currentTarget.src = FALLBACK_PHOTO;
            }
          }}
          className="aspect-square object-cover object-top w-full"
          alt="Profile Pic"
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{fullName}</h2>

        {(age || gender) && (
          <p className="text-sm text-base-content/75">
            {[age, gender].filter(Boolean).join(", ")}
          </p>
        )}

        {about && (
          <p className="text-sm text-base-content/85 wrap-break-word">
            {limitedAbout ?? about}
          </p>
        )}

        {showActions && (
          <div className="card-actions justify-center mt-5 space-x-2">
            <button
              onClick={() => handleSendRequest("ignored", _id)}
              className="btn btn-primary hover:scale-105 transition-transform duration-300 ease-in-out"
            >
              Ignore
            </button>
            <button
              onClick={() => handleSendRequest("interested", _id)}
              className="btn btn-secondary hover:scale-105 transition-transform duration-300 ease-in-out"
            >
              Interested
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCard;
