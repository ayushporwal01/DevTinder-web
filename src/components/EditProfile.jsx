import { useState } from "react";
import UserCard from "./UserCard";
import { BASE_URL } from "../utils/constants";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { addUser } from "../utils/userSlice";
import { getErrorMessage } from "../utils/getErrorMessage";

const MAX_LENGTH = 100;

const normalizeGender = (value) => {
  if (!value) return "";
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "male") return "Male";
  if (normalized === "female") return "Female";
  if (normalized === "others" || normalized === "other") return "Others";
  return value;
};

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [age, setAge] = useState(user?.age ?? "");
  const [gender, setGender] = useState(() => normalizeGender(user?.gender));
  const [photoURL, setPhotoURL] = useState(user?.photoURL || "");
  const [about, setAbout] = useState(user?.about || "");
  const [isSaving, setIsSaving] = useState(false);

  const dispatch = useDispatch();
  const { showToast } = useOutletContext();

  const limitedAbout = (about || "").slice(0, MAX_LENGTH);

  const saveProfile = async () => {
    if (isSaving) return;

    if (!firstName.trim()) {
      showToast("First name is required.", "error");
      return;
    }

    if (age !== "") {
      const parsedAge = Number(age);
      if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 120) {
        showToast("Age must be a whole number between 18 and 120.", "error");
        return;
      }
    }

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      about: limitedAbout,
      ...(age !== "" && { age: Number(age) }),
      ...(gender && { gender }),
      ...(photoURL.trim() && { photoURL: photoURL.trim() }),
    };

    try {
      setIsSaving(true);
      const res = await axios.post(BASE_URL + "/profile/edit", payload, {
        withCredentials: true,
      });

      dispatch(addUser(res.data.data));
      showToast("Profile saved successfully.", "success");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
        <form
          noValidate
          className="w-full max-w-lg"
          onSubmit={(e) => {
            e.preventDefault();
            saveProfile();
          }}
        >
          <div className="card bg-base-300 border border-white/10 shadow-xl p-6 sm:p-7 space-y-5">
            <div>
              <h1 className="text-xl font-bold tracking-tight">Edit Profile</h1>
              <p className="text-sm text-base-content/60 mt-1">
                Update how your profile card appears to other developers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="firstName" className="label text-sm font-medium">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lastName" className="label text-sm font-medium">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="age" className="label text-sm font-medium">
                  Age
                </label>
                <input
                  id="age"
                  type="number"
                  min={18}
                  max={120}
                  step={1}
                  placeholder="18+"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="input input-bordered w-full"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="gender" className="label text-sm font-medium">
                  Gender
                </label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="select select-bordered w-full"
                >
                  <option value="" disabled>
                    Select gender
                  </option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="photoURL" className="label text-sm font-medium">
                Photo URL
              </label>
              <input
                id="photoURL"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                className="input input-bordered w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="about" className="label text-sm font-medium">
                  About
                </label>
                <span className="text-xs text-base-content/50">
                  {limitedAbout.length}/{MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="about"
                rows={3}
                placeholder="Tell other developers a bit about yourself..."
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="textarea textarea-bordered w-full resize-none"
                maxLength={MAX_LENGTH}
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary w-full mt-2"
            >
              {isSaving ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>

        <div className="flex flex-col items-center gap-3 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
            Live Preview
          </span>
          <UserCard
            user={{ firstName, lastName, age, gender, photoURL, about }}
            showActions={false}
            limitedAbout={limitedAbout}
          />
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
