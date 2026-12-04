import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addFeed, appendFeed } from "../utils/feedSlice";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE_URL } from "../utils/constants";
import UserCard from "./UserCard";

const FEED_BATCH_LIMIT = 10;

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const isFetchingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const swipedIdsRef = useRef(new Set());

  const fetchFeedBatch = useCallback(
    async ({ append = false } = {}) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      try {
        const res = await axios.get(
          `${BASE_URL}/feed?limit=${FEED_BATCH_LIMIT}`,
          {
            withCredentials: true,
          },
        );
        const users = Array.isArray(res.data?.data) ? res.data.data : [];
        const filtered = users.filter(
          (user) => !swipedIdsRef.current.has(user._id),
        );

        if (users.length < FEED_BATCH_LIMIT) {
          hasMoreRef.current = false;
        }

        if (append) {
          if (filtered.length > 0) {
            dispatch(appendFeed(filtered));
          }
        } else {
          dispatch(addFeed(filtered));
        }
      } catch (err) {
        console.error(err);
      } finally {
        isFetchingRef.current = false;
        setIsLoading(false);
      }
    },
    [dispatch],
  );

  useEffect(() => {
    fetchFeedBatch({ append: false });
  }, [fetchFeedBatch]);

  // Prefetch next batch before the deck runs empty
  useEffect(() => {
    if (!isLoading && hasMoreRef.current && feed.length > 0 && feed.length <= 2) {
      fetchFeedBatch({ append: true });
    }
  }, [feed.length, isLoading, fetchFeedBatch]);

  // Preload the next 3 profile photos so promoted cards render instantaneously
  useEffect(() => {
    if (!Array.isArray(feed)) return;
    feed.slice(0, 3).forEach((user) => {
      if (user?.photoURL) {
        const img = new Image();
        img.src = user.photoURL;
      }
    });
  }, [feed]);

  const handleSwipeStart = useCallback((userId) => {
    swipedIdsRef.current.add(userId);
  }, []);

  const handleSwipeRollback = useCallback((userId) => {
    swipedIdsRef.current.delete(userId);
  }, []);

  if (isLoading && (!feed || feed.length === 0)) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <span className="loading loading-spinner loading-md" />
      </div>
    );
  }

  if (!feed || feed.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <h1 className="text-lg text-base-content/75">No New Users Found!</h1>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-4 overflow-hidden">
      <div className="relative flex items-center justify-center">
        {feed[1] && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center scale-95 opacity-75 pointer-events-none transition-transform duration-200"
          >
            <UserCard key={feed[1]._id} user={feed[1]} />
          </div>
        )}
        <div className="relative z-10">
          <UserCard
            key={feed[0]._id}
            user={feed[0]}
            onSwipe={handleSwipeStart}
            onSwipeRollback={handleSwipeRollback}
          />
        </div>
      </div>
    </div>
  );
};

export default Feed;
