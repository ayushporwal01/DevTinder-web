import { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { removeUserFromFeed } from "../utils/feedSlice";
import { getErrorMessage } from "../utils/getErrorMessage";

const FALLBACK_PHOTO =
  "https://i.pinimg.com/1200x/65/f4/d9/65f4d91a400d893d02d1151c4616bba5.jpg";

const UserCard = ({ user, showActions = true, limitedAbout }) => {
  const { _id, firstName, lastName, photoURL, age, gender, about, skills } =
    user;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();
  const outletContext = useOutletContext();

  const handleSendRequest = async (status, userId) => {
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      await axios.post(
        BASE_URL + "/request/send/" + status + "/" + userId,
        {},
        { withCredentials: true },
      );
      dispatch(removeUserFromFeed(userId));
    } catch (err) {
      outletContext?.showToast?.(getErrorMessage(err), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Your Name";
  const displayAbout = limitedAbout ?? about;
  const visibleSkills = Array.isArray(skills) ? skills.slice(0, 3) : [];

  return (
    <div className="card bg-base-300 border border-white/10 w-72 rounded-2xl shadow-xl overflow-hidden">
      <figure className="relative h-56 bg-base-200 overflow-hidden">
        <img
          src={photoURL || FALLBACK_PHOTO}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_PHOTO) {
              e.currentTarget.src = FALLBACK_PHOTO;
            }
          }}
          className="h-full w-full object-cover object-top"
          alt={fullName}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-base-300 via-base-300/35 to-transparent" />
      </figure>

      <div className="card-body p-4 gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight leading-snug truncate">
            {fullName}
            {age ? (
              <span className="font-normal text-base-content/70">, {age}</span>
            ) : null}
          </h2>
          {gender && (
            <span className="badge badge-outline badge-xs border-white/15 text-base-content/70 shrink-0">
              {gender}
            </span>
          )}
        </div>

        {displayAbout && (
          <p
            className={`text-sm leading-snug text-base-content/75 wrap-break-word ${
              showActions ? "line-clamp-2" : ""
            }`}
          >
            {displayAbout}
          </p>
        )}

        {visibleSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 text-[11px] rounded-full bg-white/5 border border-white/10 text-base-content/70"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {showActions && (
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              disabled={isSubmitting}
              onClick={() => handleSendRequest("ignored", _id)}
              className="btn btn-sm h-9 btn-outline border-white/15 hover:bg-error/15 hover:border-error/50 hover:text-error transition-colors"
            >
              Ignore
            </button>
            <button
              disabled={isSubmitting}
              onClick={() => handleSendRequest("interested", _id)}
              className="btn btn-sm h-9 btn-primary"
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
