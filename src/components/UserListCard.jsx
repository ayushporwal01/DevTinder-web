import { FALLBACK_PHOTO } from "../utils/constants";

/**
 * Shared responsive row card for displaying a user in Connections and Requests lists.
 */
const UserListCard = ({ user, actions }) => {
  const { firstName, lastName, age, gender, photoURL, about, skills } = user;
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "User";
  const visibleSkills = Array.isArray(skills) ? skills.slice(0, 4) : [];

  return (
    <div className="w-full bg-base-300 border border-white/10 rounded-2xl shadow-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:border-white/20">
      <div className="flex items-start gap-4 min-w-0 flex-1">
        <img
          src={photoURL || FALLBACK_PHOTO}
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_PHOTO) {
              e.currentTarget.src = FALLBACK_PHOTO;
            }
          }}
          className="w-16 h-16 sm:w-18 sm:h-18 rounded-full object-cover object-top shrink-0 ring-2 ring-white/10 bg-base-200"
          alt={fullName}
        />

        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold tracking-tight truncate">
              {fullName}
              {age ? (
                <span className="font-normal text-base-content/70">
                  , {age}
                </span>
              ) : null}
            </h3>
            {gender && (
              <span className="badge badge-outline badge-xs border-white/15 text-base-content/70">
                {gender}
              </span>
            )}
          </div>

          {about && (
            <p className="text-sm text-base-content/75 wrap-break-word line-clamp-2">
              {about}
            </p>
          )}

          {visibleSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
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
        </div>
      </div>

      {actions && <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">{actions}</div>}
    </div>
  );
};

export default UserListCard;
