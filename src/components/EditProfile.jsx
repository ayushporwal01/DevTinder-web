import { useState } from "react";
import UserCard from "./UserCard";
import { BASE_URL } from "../utils/constants";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { addUser } from "../utils/userSlice";
import { getErrorMessage } from "../utils/getErrorMessage";

const MAX_LENGTH = 100;

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [age, setAge] = useState(user?.age ?? "");
  const [gender, setGender] = useState(user?.gender || "");
  const [photoURL, setPhotoURL] = useState(user?.photoURL || "");
  const [about, setAbout] = useState(user?.about || "");
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const { showToast } = useOutletContext();

  const limitedAbout = (about || "").slice(0, MAX_LENGTH);

  const saveProfile = async () => {
    setError("");

    if (!firstName.trim()) {
      const msg = "First name is required.";
      setError(msg);
      showToast(msg, "error");
      return;
    }

    if (age !== "") {
      const parsedAge = Number(age);
      if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 120) {
        const msg = "Age must be a whole number between 18 and 120.";
        setError(msg);
        showToast(msg, "error");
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
      const res = await axios.post(BASE_URL + "/profile/edit", payload, {
        withCredentials: true,
      });

      dispatch(addUser(res.data.data));
      showToast("Profile saved successfully.", "success");
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="flex justify-center gap-x-10 mt-5">
      <form
        noValidate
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
            className="input w-full"
          />

          <label htmlFor="lastName" className="label">
            Last Name
          </label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="input w-full"
          />

          <label htmlFor="age" className="label">
            Age
          </label>
          <input
            id="age"
            type="number"
            min={18}
            max={120}
            step={1}
            placeholder="Enter age (18+)"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="input w-full"
          />

          <label htmlFor="gender" className="label">
            Gender
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="select w-full"
          >
            <option value="" disabled>
              Select a gender
            </option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Others">Others</option>
          </select>

          <label htmlFor="photoURL" className="label">
            Photo URL
          </label>
          <input
            id="photoURL"
            type="text"
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
            className="input w-full"
          />

          <label htmlFor="about" className="label">
            About
          </label>
          <textarea
            id="about"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className="textarea w-full"
            maxLength={MAX_LENGTH}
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
  );
};

export default EditProfile;
