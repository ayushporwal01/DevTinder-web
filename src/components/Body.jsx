import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Navbar from "./Navbar";
import Footer from "./Footer";

import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

const Body = () => {
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const userData = useSelector((store) => store.user);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(BASE_URL + "/profile/view", {
          withCredentials: true,
        });
        dispatch(addUser(res.data));
      } catch (err) {
        if (err.response?.status === 401 && location.pathname !== "/login") {
          navigate("/login");
        }
      }
    };

    if (!userData && location.pathname !== "/login") {
      fetchUser();
    }
  }, [userData, dispatch, navigate, location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isLoginForm={isLoginForm}
        setIsLoginForm={setIsLoginForm}
        showToast={showToast}
      />
      <main className="flex-1 flex flex-col">
        <Outlet context={{ isLoginForm, setIsLoginForm, showToast }} />
      </main>
      <Footer />

      {toast && (
        <div className="toast toast-top toast-center z-50">
          <div
            className={`alert ${
              toast.type === "error" ? "alert-error" : "alert-success"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Body;
