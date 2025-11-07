"use client";

import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { toast } from "react-hot-toast";

interface CreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onBalanceUpdate: () => void;
}

interface Transaction {
  id: string;
  amount: number;
  type: string;
  reason: string;
  timestamp: number;
  balanceAfter: number;
}

export default function CreditModal({
  isOpen,
  onClose,
  currentBalance,
  onBalanceUpdate,
}: CreditModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingCredits, setAddingCredits] = useState(false);

  const creditPackages = [
    { amount: 10, price: "$5", popular: false },
    { amount: 25, price: "$10", popular: true },
    { amount: 50, price: "$18", popular: false },
    { amount: 100, price: "$30", popular: false },
  ];

  useEffect(() => {
    if (isOpen) {
      fetchTransactions();
    }
  }, [isOpen]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/credits/history");
      const data = await response.json();
      if (data.success) {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCredits = async (amount: number) => {
    try {
      setAddingCredits(true);
      const response = await fetch("/api/credits/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          reason: `Purchased ${amount} credits`,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`Added ${amount} credits!`);
        onBalanceUpdate();
        fetchTransactions();
      } else {
        toast.error("Failed to add credits");
      }
    } catch (error) {
      console.error("Error adding credits:", error);
      toast.error("Failed to add credits");
    } finally {
      setAddingCredits(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-2xl font-bold leading-6 text-gray-900 mb-4"
                >
                  Credit Management
                </Dialog.Title>

                {/* Current Balance */}
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-600 mb-1">Current Balance</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {currentBalance} Credits
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    1 credit = 1 bio generation
                  </p>
                </div>

                {/* Credit Packages */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Get More Credits (Demo)
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {creditPackages.map((pkg) => (
                      <button
                        key={pkg.amount}
                        onClick={() => handleAddCredits(pkg.amount)}
                        disabled={addingCredits}
                        className={`relative p-4 rounded-lg border-2 transition-all ${
                          pkg.popular
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-300 bg-white hover:border-gray-400"
                        } ${addingCredits ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        {pkg.popular && (
                          <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                            Popular
                          </span>
                        )}
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {pkg.amount}
                          </p>
                          <p className="text-sm text-gray-600">Credits</p>
                          <p className="text-lg font-semibold text-gray-900 mt-2">
                            {pkg.price}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    * This is a demo. No actual payment is processed.
                  </p>
                </div>

                {/* Transaction History */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Transaction History
                  </h4>
                  <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                    {loading ? (
                      <div className="p-4 text-center text-gray-500">
                        Loading...
                      </div>
                    ) : transactions.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        No transactions yet
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-200">
                        {transactions.map((transaction) => (
                          <div
                            key={transaction.id}
                            className="p-3 hover:bg-gray-50"
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {transaction.reason}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {formatDate(transaction.timestamp)}
                                </p>
                              </div>
                              <div className="text-right ml-4">
                                <p
                                  className={`text-sm font-semibold ${
                                    transaction.amount > 0
                                      ? "text-green-600"
                                      : "text-red-600"
                                  }`}
                                >
                                  {transaction.amount > 0 ? "+" : ""}
                                  {transaction.amount}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Balance: {transaction.balanceAfter}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Close Button */}
                <div className="mt-6">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 focus:outline-none"
                    onClick={onClose}
                  >
                    Close
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
