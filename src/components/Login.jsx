import { useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../utils/userSlice";
import { useNavigate, useOutletContext } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { getErrorMessage } from "../utils/getErrorMessage";

const Login = () => {
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const { isLoginForm, error, setError, showToast } = useOutletContext();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post(
        BASE_URL + "/login",
        {
          emailId,
          password,
        },
        { withCredentials: true },
      );

      // Unwrap res.data.data so Navbar and EditProfile receive the user object directly
      dispatch(addUser(res.data.data));
      showToast("Login successful", "success");
      navigate("/");
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      showToast(message, "error");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post(
        BASE_URL + "/signup",
        { firstName, lastName, emailId, password },
        { withCredentials: true },
      );
      dispatch(addUser(res.data.data));
      showToast("Account created successfully", "success");
      navigate("/profile");
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      showToast(message, "error");
    }
  };

  return (
    <div className="flex flex-col items-center mt-16">
      {!user && (
        <form onSubmit={isLoginForm ? handleLogin : handleSignup}>
          <div className="fieldset bg-base-300 border-base-300 rounded-box w-96 border p-8">
            <h1 className="mx-auto my-1.5 text-[1.2rem] font-bold">
              {isLoginForm ? "Login" : "Sign up"}
            </h1>

            {!isLoginForm && (
              <>
                <label className="label">FirstName</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input"
                  placeholder="FirstName"
                />

                <label className="label">LastName</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input"
                  placeholder="LastName"
                />
              </>
            )}

            <label className="label">Email</label>
            <input
              type="email"
              value={emailId}
              onChange={(e) => {
                setEmailId(e.target.value);
                setError("");
              }}
              className="input"
              placeholder="Email"
            />

            <label className="label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              className="input"
              placeholder="Password"
            />

            <p className="text-red-500">{error}</p>
            <button type="submit" className="btn btn-neutral mt-4">
              {isLoginForm ? "Login" : "Sign up"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Login;
