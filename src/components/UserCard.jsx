import { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { removeUserFromFeed } from "../utils/feedSlice";
import { getErrorMessage } from "../utils/getErrorMessage";

const FALLBACK_PHOTO =
  "https://i.pinimg.com/1200x/65/f4/d9/65f4d91a400d893d02d1151c4616bba5.jpg";

const UserCard = ({
  user,
  showActions = true,
  limitedAbout,
  compact = showActions,
}) => {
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

  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || "Your Name";
  const displayAbout = limitedAbout ?? about;
  const visibleSkills = Array.isArray(skills)
    ? skills.slice(0, compact ? 3 : 4)
    : [];

  return (
    <div
      className={`card bg-base-300 border border-white/10 rounded-2xl overflow-hidden ${
        compact ? "w-72 shadow-xl" : "w-80 shadow-2xl"
      }`}
    >
      <figure
        className={`relative bg-base-200 overflow-hidden ${
          compact ? "h-56" : "aspect-square"
        }`}
      >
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
        {!compact && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300 via-base-300/40 to-transparent" />
        )}
      </figure>

      <div className={`card-body ${compact ? "p-4 gap-2" : "p-5 gap-3"}`}>
        <div
          className={`flex justify-between gap-2 ${
            compact ? "items-center" : "items-start"
          }`}
        >
          <h2
            className={`font-bold tracking-tight leading-snug ${
              compact ? "text-lg truncate" : "text-xl"
            }`}
          >
            {fullName}
            {age ? (
              <span className="font-normal text-base-content/70">, {age}</span>
            ) : null}
          </h2>
          {gender && (
            <span
              className={`badge badge-outline border-white/15 text-base-content/70 shrink-0 ${
                compact ? "badge-xs" : "badge-sm mt-1"
              }`}
            >
              {gender}
            </span>
          )}
        </div>

        {displayAbout && (
          <p
            className={`text-sm wrap-break-word ${
              compact
                ? "leading-snug text-base-content/75 line-clamp-2"
                : "leading-relaxed text-base-content/80"
            }`}
          >
            {displayAbout}
          </p>
        )}

        {visibleSkills.length > 0 && (
          <div className={`flex flex-wrap gap-1.5 ${compact ? "" : "pt-0.5"}`}>
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className={`rounded-full bg-white/5 border border-white/10 ${
                  compact
                    ? "px-2 py-0.5 text-[11px] text-base-content/70"
                    : "px-2.5 py-0.5 text-xs text-base-content/75"
                }`}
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
