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
  const visibleSkills = Array.isArray(skills) ? skills.slice(0, 4) : [];

  return (
    <div className="card bg-base-300 border border-white/10 w-80 rounded-2xl shadow-2xl overflow-hidden">
      <figure className="relative aspect-square bg-base-200 overflow-hidden">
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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300 via-base-300/40 to-transparent" />
      </figure>

      <div className="card-body p-5 gap-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight leading-snug">
            {fullName}
            {age ? (
              <span className="font-normal text-base-content/70">, {age}</span>
            ) : null}
          </h2>
          {gender && (
            <span className="badge badge-outline badge-sm border-white/15 text-base-content/70 shrink-0 mt-1">
              {gender}
            </span>
          )}
        </div>

        {displayAbout && (
          <p className="text-sm leading-relaxed text-base-content/80 wrap-break-word">
            {displayAbout}
          </p>
        )}

        {visibleSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-0.5 text-xs rounded-full bg-white/5 border border-white/10 text-base-content/75"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {showActions && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              disabled={isSubmitting}
              onClick={() => handleSendRequest("ignored", _id)}
              className="btn btn-outline border-white/15 hover:bg-error/15 hover:border-error/50 hover:text-error transition-colors"
            >
              Ignore
            </button>
            <button
              disabled={isSubmitting}
              onClick={() => handleSendRequest("interested", _id)}
              className="btn btn-primary"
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
