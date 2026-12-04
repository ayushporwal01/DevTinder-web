import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../utils/feedSlice";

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

  return (
    <div className="card bg-base-300 w-72 shadow-sm">
      <figure>
        <img src={photoURL} className="aspect-square object-cover object-top w-full" alt="Profile Pic" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{firstName + " " + lastName}</h2>

        {(age || gender) && (
          <p>{[age, gender].filter(Boolean).join(", ")}</p>
        )}

        {about && <p className="wrap-break-word">{limitedAbout ?? about}</p>}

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
