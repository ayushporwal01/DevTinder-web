import { useEffect, useState } from "react";
import { BASE_URL } from "../utils/constants";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { addRequests, removeRequest } from "../utils/RequestSlice";
import { getErrorMessage } from "../utils/getErrorMessage";
import UserListCard from "./UserListCard";

const Requests = () => {
  const requests = useSelector((store) => store.requests);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(requests.length === 0);
  const [processingId, setProcessingId] = useState(null);
  const { showToast } = useOutletContext();

  const reviewRequest = async (status, requestId) => {
    if (processingId) return;
    try {
      setProcessingId(requestId);
      await axios.post(
        BASE_URL + "/request/review/" + status + "/" + requestId,
        {},
        { withCredentials: true },
      );
      dispatch(removeRequest(requestId));
      showToast(
        status === "accepted"
          ? "Connection request accepted"
          : "Connection request rejected",
        "success",
      );
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setProcessingId(null);
    }
  };

  useEffect(() => {
    let ignore = false;

    const fetchRequests = async () => {
      try {
        const res = await axios.get(BASE_URL + "/user/requests/received", {
          withCredentials: true,
        });
        if (!ignore) {
          const validRequests = (
            Array.isArray(res.data?.data) ? res.data.data : []
          ).filter((req) => req?.fromUserId);
          dispatch(addRequests(validRequests));
        }
      } catch (err) {
        if (!ignore) {
          showToast(getErrorMessage(err), "error");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchRequests();

    return () => {
      ignore = true;
    };
  }, [dispatch, showToast]);

  if (isLoading && requests.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <span className="loading loading-spinner loading-md" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl w-full mx-auto px-4 py-8 flex-1 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Connection Requests
          </h2>
          <p className="text-sm text-base-content/60 mt-0.5">
            Review developers who want to connect with you
          </p>
        </div>
        <span className="badge badge-neutral badge-md">{requests.length}</span>
      </div>

      {requests.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <p className="text-base text-base-content/70">
            No Connection Requests Found
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {requests.map((request) => {
            const isBusy = processingId === request._id;

            return (
              <UserListCard
                key={request._id}
                user={request.fromUserId}
                actions={
                  <>
                    <button
                      disabled={Boolean(processingId)}
                      onClick={() => reviewRequest("rejected", request._id)}
                      className="btn btn-sm h-9 btn-outline border-white/15 hover:bg-error/15 hover:border-error/50 hover:text-error transition-colors"
                    >
                      {isBusy ? "..." : "Reject"}
                    </button>
                    <button
                      disabled={Boolean(processingId)}
                      onClick={() => reviewRequest("accepted", request._id)}
                      className="btn btn-sm h-9 btn-primary"
                    >
                      {isBusy ? "..." : "Accept"}
                    </button>
                  </>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Requests;
