import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { addConnections } from "../utils/ConnectionSlice";
import { getErrorMessage } from "../utils/getErrorMessage";
import UserListCard from "./UserListCard";

const Connections = () => {
  const dispatch = useDispatch();
  const connections = useSelector((store) => store.connections);
  const [isLoading, setIsLoading] = useState(connections.length === 0);
  const { showToast } = useOutletContext();

  useEffect(() => {
    let ignore = false;

    const fetchConnections = async () => {
      try {
        const res = await axios.get(BASE_URL + "/user/connections", {
          withCredentials: true,
        });

        if (!ignore) {
          dispatch(
            addConnections(Array.isArray(res.data?.data) ? res.data.data : []),
          );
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

    fetchConnections();

    return () => {
      ignore = true;
    };
  }, [dispatch, showToast]);

  if (isLoading && connections.length === 0) {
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
          <h2 className="text-2xl font-bold tracking-tight">Connections</h2>
          <p className="text-sm text-base-content/60 mt-0.5">
            Developers you have matched with
          </p>
        </div>
        <span className="badge badge-neutral badge-md">
          {connections.length}
        </span>
      </div>

      {connections.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <p className="text-base text-base-content/70">No Connections Found</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {connections.map((connection) => (
            <UserListCard
              key={connection._id}
              user={connection}
              actions={
                <span className="badge badge-soft badge-success badge-sm">
                  Connected
                </span>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Connections;
