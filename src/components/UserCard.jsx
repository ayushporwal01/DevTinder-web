import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import {
  prependUserToFeed,
  removeUserFromFeed,
} from "../utils/feedSlice";
import { getErrorMessage } from "../utils/getErrorMessage";

const FALLBACK_PHOTO =
  "https://i.pinimg.com/1200x/65/f4/d9/65f4d91a400d893d02d1151c4616bba5.jpg";
const SWIPE_THRESHOLD = 95;
const SWIPE_EXIT_MS = 140;

const UserCard = ({
  user,
  showActions = true,
  limitedAbout,
  compact = showActions,
  onSwipe,
  onSwipeRollback,
}) => {
  const { _id, firstName, lastName, photoURL, age, gender, about, skills } =
    user;
  const [isSwipingOut, setIsSwipingOut] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState(null);
  const dragStartRef = useRef(null);
  const exitTimerRef = useRef(null);

  const dispatch = useDispatch();
  const outletContext = useOutletContext();

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const sendSwipeRequest = async (status) => {
    try {
      await axios.post(
        BASE_URL + "/request/send/" + status + "/" + _id,
        {},
        { withCredentials: true },
      );
    } catch (err) {
      onSwipeRollback?.(_id);
      dispatch(prependUserToFeed(user));
      outletContext?.showToast?.(getErrorMessage(err), "error");
    }
  };

  const triggerSwipeAction = (direction) => {
    if (!showActions || isSwipingOut) return;
    setIsSwipingOut(true);
    setExitDirection(direction);
    setDragOffset({ x: direction === "right" ? 420 : -420, y: 24 });

    const status = direction === "right" ? "interested" : "ignored";
    onSwipe?.(_id);
    sendSwipeRequest(status);

    // Promote the next card right after the slide-out animation instead of waiting for network
    exitTimerRef.current = setTimeout(() => {
      dispatch(removeUserFromFeed(_id));
    }, SWIPE_EXIT_MS);
  };

  const handlePointerDown = (e) => {
    if (!showActions || isSwipingOut) return;
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest("button")) return;

    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = (e.clientY - dragStartRef.current.y) * 0.25;
    setDragOffset({ x: dx, y: dy });
  };

  const finishDrag = (e) => {
    if (!isDragging) return;
    if (dragStartRef.current?.pointerId !== undefined) {
      try {
        e.currentTarget.releasePointerCapture?.(dragStartRef.current.pointerId);
      } catch {
        // Ignore if pointer capture was already released
      }
    }
    dragStartRef.current = null;
    setIsDragging(false);

    if (dragOffset.x >= SWIPE_THRESHOLD) {
      triggerSwipeAction("right");
    } else if (dragOffset.x <= -SWIPE_THRESHOLD) {
      triggerSwipeAction("left");
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || "Your Name";
  const displayAbout = limitedAbout ?? about;
  const visibleSkills = Array.isArray(skills)
    ? skills.slice(0, compact ? 3 : 4)
    : [];

  const interestedOpacity =
    showActions && dragOffset.x > 20
      ? Math.min(1, (dragOffset.x - 20) / (SWIPE_THRESHOLD - 20))
      : 0;
  const ignoreOpacity =
    showActions && dragOffset.x < -20
      ? Math.min(1, (-dragOffset.x - 20) / (SWIPE_THRESHOLD - 20))
      : 0;

  const cardStyle = showActions
    ? {
        transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${
          dragOffset.x * 0.06
        }deg)`,
        opacity: exitDirection ? 0 : 1,
      }
    : undefined;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={cardStyle}
      className={`card bg-base-300 border border-white/10 rounded-2xl overflow-hidden ${
        compact ? "w-72 shadow-xl" : "w-80 shadow-2xl"
      } ${
        showActions
          ? `select-none touch-pan-y cursor-grab active:cursor-grabbing ${
              isDragging
                ? ""
                : "transition-[transform,opacity] duration-200 ease-out"
            }`
          : ""
      }`}
    >
      <figure
        className={`relative bg-base-200 overflow-hidden ${
          compact ? "h-56" : "aspect-square"
        }`}
      >
        <img
          src={photoURL || FALLBACK_PHOTO}
          draggable={false}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_PHOTO) {
              e.currentTarget.src = FALLBACK_PHOTO;
            }
          }}
          className="h-full w-full object-cover object-top pointer-events-none"
          alt={fullName}
        />
        {!compact && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-base-300 via-base-300/40 to-transparent" />
        )}

        {showActions && interestedOpacity > 0 && (
          <div
            style={{ opacity: interestedOpacity }}
            className="pointer-events-none absolute top-4 left-4 rounded-lg border-2 border-emerald-400 bg-emerald-500/20 px-3 py-1 text-sm font-extrabold tracking-wider text-emerald-300 -rotate-12"
          >
            INTERESTED
          </div>
        )}

        {showActions && ignoreOpacity > 0 && (
          <div
            style={{ opacity: ignoreOpacity }}
            className="pointer-events-none absolute top-4 right-4 rounded-lg border-2 border-rose-400 bg-rose-500/20 px-3 py-1 text-sm font-extrabold tracking-wider text-rose-300 rotate-12"
          >
            REJECT
          </div>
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
              disabled={isSwipingOut}
              onClick={() => triggerSwipeAction("left")}
              className="btn btn-sm h-9 btn-outline border-white/15 hover:bg-error/15 hover:border-error/50 hover:text-error transition-colors"
            >
              Ignore
            </button>
            <button
              disabled={isSwipingOut}
              onClick={() => triggerSwipeAction("right")}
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
