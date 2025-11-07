"use client";

import Link from "next/link";
import { useState } from "react";
import Github from "./GitHub";
import CreditDisplay from "./CreditDisplay";
import CreditModal from "./CreditModal";

export default function Header() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [balance, setBalance] = useState(0);

  const handleBalanceUpdate = async () => {
    try {
      const response = await fetch("/api/credits/balance");
      const data = await response.json();
      if (data.success) {
        setBalance(data.balance);
      }
    } catch (error) {
      console.error("Error updating balance:", error);
    }
  };

  return (
    <>
      <header className="flex justify-between items-center w-full mt-5 border-b-2 pb-7 sm:px-4 px-2">
        <Link href="/" className="flex space-x-3">
          <img
            alt="header text"
            src="/write.svg"
            className="sm:w-9 sm:h-9 w-8 h-8"
          />
          <h1 className="sm:text-3xl text-2xl font-bold ml-2 tracking-tight">
            twitterbio.io
          </h1>
        </Link>
        <div className="flex items-center space-x-3">
          <CreditDisplay onOpenModal={() => setIsModalOpen(true)} />
          <a
            className="flex max-w-fit items-center justify-center space-x-2 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm text-gray-600 shadow-md transition-colors hover:bg-gray-100"
            href="https://github.com/Nutlope/twitterbio"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github />
            <p className="hidden sm:block">Star on GitHub</p>
          </a>
        </div>
      </header>
      <CreditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentBalance={balance}
        onBalanceUpdate={handleBalanceUpdate}
      />
    </>
  );
}
