import { useState } from "react";
import UserCard from "./UserCard";
import { BASE_URL } from "../utils/constants";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";

const MAX_LENGTH = 100;

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user?.firstName);
  const [lastName, setLastName] = useState(user?.lastName);
  const [age, setAge] = useState(user?.age);
  const [gender, setGender] = useState(user?.gender);
  const [photoURL, setPhotoURL] = useState(user?.photoURL);
  const [about, setAbout] = useState(user?.about);
  const [error, setError] = useState("");
  const [toast, showToast] = useState(false);
  const [isDropdownOpen, setIsDropDownOpen] = useState(false);

  const dispatch = useDispatch();

  const limitedAbout = (about || "").slice(0, MAX_LENGTH);

  const saveProfile = async () => {
    setError("");
    try {
      const res = await axios.post(
        BASE_URL + "/profile/edit",
        {
          firstName,
          lastName,
          age,
          gender,
          photoURL,
          about,
        },
        { withCredentials: true },
      );

      dispatch(addUser(res.data.data));
      showToast(true);
      setTimeout(() => {
        showToast(false);
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || err.message);
    }
  };

  return (
    <>
      <div className="flex justify-center gap-x-10 mt-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveProfile();
          }}
        >
          <fieldset className="fieldset bg-base-300 border-base-300 rounded-box border w-xs p-5">
            <h1 className="mx-auto my-1.5 text-[1.1rem] font-bold">
              Edit Profile
            </h1>

            <label htmlFor="firstName" className="label">
              First Name
            </label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="input"
            />

            <label htmlFor="lastName" className="label">
              Last Name
            </label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="input"
            />

            <label htmlFor="age" className="label">
              Age
            </label>
            <input
              id="age"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="input"
            />

            <label id="gender" className="label">
              Gender
            </label>

            <div
              className={`dropdown ${isDropdownOpen ? "dropdown-open" : ""} w-full`}
              onMouseEnter={() => setIsDropDownOpen(true)}
              onMouseLeave={() => setIsDropDownOpen(false)}
            >
              <button
                aria-labelledby="gender"
                type="button"
                className="btn input w-full justify-start font-normal"
                onClick={() => setIsDropDownOpen((prev) => !prev)}
              >
                {gender || "Select a gender"}
              </button>

              {isDropdownOpen && (
                <ul className="dropdown-content menu bg-base-100 rounded-box z-10 w-full p-2 shadow-sm">
                  {["Male", "Female", "Others"].map((option) => (
                    <li key={option}>
                      <button
                        type="button"
                        onClick={() => {
                          setGender(option);
                          setIsDropDownOpen(false);
                        }}
                      >
                        {option}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label htmlFor="photoURL" className="label">
              Photo URL
            </label>
            <input
              id="photoURL"
              type="text"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              className="input"
            />

            <label htmlFor="about" className="label">
              About
            </label>
            <textarea
              id="about"
              type="text"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="textarea"
              maxLength={MAX_LENGTH}
              required
            />

            <p className="text-xs text-gray-500 text-right mt-1">
              {limitedAbout.length}/{MAX_LENGTH}
            </p>

            <p className="text-red-500">{error}</p>
            <button type="submit" className="btn btn-neutral mt-4">
              Save
            </button>
          </fieldset>
        </form>

        <div className="flex items-start">
          <UserCard
            user={{ firstName, lastName, age, gender, photoURL, about }}
            showActions={false}
            limitedAbout={limitedAbout}
          />
        </div>
      </div>

      {toast && (
        <div className="toast toast-top toast-center">
          <div className="alert alert-success">
            <span>Profile saved successfully.</span>
          </div>
        </div>
      )}
    </>
  );
};

export default EditProfile;
