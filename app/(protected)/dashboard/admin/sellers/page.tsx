"use client";

import { useEffect, useState } from "react";
import {
  getSellerRequests,
  updateSellerRequest,
} from "@/features/seller/services/seller";

export default function AdminSellersPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      setLoading(true);

      const data = await getSellerRequests();

      setRequests(data);
    } catch (error) {
      console.error("Failed to load seller requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDecision = async (
    id: number,
    status: "APPROVED" | "REJECTED",
  ) => {
    try {
      await updateSellerRequest(id, status);

      await loadRequests();
    } catch (error) {
      console.error("Failed to update seller request:", error);
    }
  };

  if (loading) {
    return (
      <main className="p-6">
        <p>Loading seller requests...</p>
      </main>
    );
  }

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Seller Requests</h1>

      {requests.length === 0 ? (
        <p className="mt-6 text-gray-500">No seller requests found.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="rounded-xl border p-5">
              <div>
                <h2 className="font-semibold">{request.storeName}</h2>

                <p className="mt-1 text-sm text-gray-500">
                  {request.user?.name}
                </p>

                <p className="text-sm text-gray-500">{request.user?.email}</p>

                <p className="text-sm text-gray-500">{request.phone}</p>

                <p className="text-sm text-gray-500">{request.address}</p>

                <p className="mt-2 text-sm">
                  Status: <span className="font-medium">{request.status}</span>
                </p>
              </div>

              {request.status === "PENDING" && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleDecision(request.id, "APPROVED")}
                    className="rounded-lg bg-black px-4 py-2 text-white"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => handleDecision(request.id, "REJECTED")}
                    className="rounded-lg border px-4 py-2"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
