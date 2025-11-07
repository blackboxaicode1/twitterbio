"use client";

import { useEffect, useState } from "react";

interface CreditDisplayProps {
  onOpenModal?: () => void;
}

export default function CreditDisplay({ onOpenModal }: CreditDisplayProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBalance = async () => {
    try {
      const response = await fetch("/api/credits/balance");
      const data = await response.json();
      if (data.success) {
        setBalance(data.balance);
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
    // Refresh balance every 5 seconds
    const interval = setInterval(fetchBalance, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center space-x-2 px-4 py-2 rounded-full border border-gray-300 bg-white">
        <span className="text-sm text-gray-600">Loading...</span>
      </div>
    );
  }

  const isLow = balance !== null && balance <= 3;
  const isEmpty = balance !== null && balance === 0;

  return (
    <button
      onClick={onOpenModal}
      className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-colors ${
        isEmpty
          ? "border-red-500 bg-red-50 hover:bg-red-100"
          : isLow
          ? "border-yellow-500 bg-yellow-50 hover:bg-yellow-100"
          : "border-gray-300 bg-white hover:bg-gray-50"
      }`}
    >
      <svg
        className={`w-5 h-5 ${
          isEmpty
            ? "text-red-600"
            : isLow
            ? "text-yellow-600"
            : "text-gray-600"
        }`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span
        className={`text-sm font-medium ${
          isEmpty
            ? "text-red-700"
            : isLow
            ? "text-yellow-700"
            : "text-gray-700"
        }`}
      >
        {balance} {balance === 1 ? "Credit" : "Credits"}
      </span>
    </button>
  );
}
