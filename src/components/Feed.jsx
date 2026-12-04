import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../utils/feedSlice";
import { useEffect } from "react";
import { BASE_URL } from "../utils/constants";
import UserCard from "./UserCard";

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
      <div className="flex-1 flex items-center justify-center px-4">
        <h1 className="text-lg text-base-content/75">No New Users Found!</h1>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-4 overflow-hidden">
      <UserCard key={feed[0]._id} user={feed[0]} />
    </div>
  );
};

export default Feed;
