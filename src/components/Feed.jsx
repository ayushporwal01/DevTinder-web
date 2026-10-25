import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../utils/feedSlice";
import { useEffect } from "react";
import { BASE_URL } from "../utils/constants";
import UserCard from "./UserCard";
import Footer from "./Footer";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();

  const getFeed = async () => {
    try {
      const res = await axios.get(BASE_URL + "/feed", {
        withCredentials: true,
      });
      console.log(res.data);
      dispatch(addFeed(res.data.data));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!feed || feed.length === 0) {
    return (
      <>
        <h1 className="flex justify-center text-[1.2rem] my-64">
          No New Users Found!
        </h1>
      </>
    );
  }

  return (
    <div className="flex flex-col">
      <main>
        {feed && (
          <div className="flex justify-center mt-12">
            <UserCard user={feed[0]} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Feed;
