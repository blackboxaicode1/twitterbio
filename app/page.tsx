"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import DropDown, { VibeType } from "../components/DropDown";
import Footer from "../components/Footer";
import Header from "../components/Header";
import LoadingDots from "../components/LoadingDots";
import Toggle from "../components/Toggle";
import { ChatCompletionStream } from "together-ai/lib/ChatCompletionStream";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [bio, setBio] = useState("");
  const [vibe, setVibe] = useState<VibeType>("Professional");
  const [generatedBios, setGeneratedBios] = useState<String>("");
  const [isLlama, setIsLlama] = useState(false);
  const [credits, setCredits] = useState<number | null>(null);

  const bioRef = useRef<null | HTMLDivElement>(null);

  const scrollToBios = () => {
    if (bioRef.current !== null) {
      bioRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Fetch credits on mount and set up user ID cookie
  useEffect(() => {
    const fetchCredits = async () => {
      try {
        const response = await fetch("/api/credits/balance");
        const data = await response.json();
        if (data.success) {
          setCredits(data.balance);
          // Set user ID cookie if not exists
          if (!document.cookie.includes("userId")) {
            document.cookie = `userId=${data.userId}; path=/; max-age=31536000`;
          }
        }
      } catch (error) {
        console.error("Error fetching credits:", error);
      }
    };
    fetchCredits();
    // Refresh credits every 5 seconds
    const interval = setInterval(fetchCredits, 5000);
    return () => clearInterval(interval);
  }, []);

  const prompt = `Generate 3 ${
    vibe === "Casual" ? "relaxed" : vibe === "Funny" ? "silly" : "Professional"
  } twitter biographies with no hashtags and clearly labeled "1.", "2.", and "3.". Only return these 3 twitter bios, nothing else. ${
    vibe === "Funny" ? "Make the biographies humerous" : ""
  }Make sure each generated biography is less than 300 characters, has short sentences that are found in Twitter bios, and feel free to use this context as well: ${bio}${
    bio.slice(-1) === "." ? "" : "."
  }`;

  const generateBio = async (e: any) => {
    e.preventDefault();

    // Check if user has enough credits
    if (credits !== null && credits < 1) {
      toast.error("Insufficient credits! Please add more credits to continue.");
      return;
    }

    setGeneratedBios("");
    setLoading(true);

    try {
      const response = await fetch("/api/together", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          model: isLlama
            ? "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo"
            : "mistralai/Mixtral-8x7B-Instruct-v0.1",
        }),
      });

      if (!response.ok) {
        // Handle credit-related errors
        if (response.status === 402) {
          const errorData = await response.json();
          toast.error(errorData.message || "Insufficient credits");
          setLoading(false);
          return;
        }
        throw new Error(response.statusText);
      }

      const runner = ChatCompletionStream.fromReadableStream(response.body!);
      runner.on("content", (delta) =>
        setGeneratedBios((prev) => prev + delta)
      );

      // Refresh credits after generation
      const creditsResponse = await fetch("/api/credits/balance");
      const creditsData = await creditsResponse.json();
      if (creditsData.success) {
        setCredits(creditsData.balance);
      }

      scrollToBios();
    } catch (error) {
      console.error("Error generating bio:", error);
      toast.error("Failed to generate bio. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex max-w-5xl mx-auto flex-col items-center justify-center py-2 min-h-screen">
      <Header />
      <main className="flex flex-1 w-full flex-col items-center justify-center text-center px-4 mt-12 sm:mt-20">
        <p className="border rounded-2xl py-1 px-4 text-slate-500 text-sm mb-5 hover:scale-105 transition duration-300 ease-in-out">
          <b>126,657</b> bios generated so far
        </p>
        <h1 className="sm:text-6xl text-4xl max-w-[708px] font-bold text-slate-900">
          Generate your next Twitter bio using AI
        </h1>
        <div className="mt-7">
          <Toggle isGPT={isLlama} setIsGPT={setIsLlama} />
        </div>

        <div className="max-w-xl w-full">
          <div className="flex mt-10 items-center space-x-3">
            <Image
              src="/1-black.png"
              width={30}
              height={30}
              alt="1 icon"
              className="mb-5 sm:mb-0"
            />
            <p className="text-left font-medium">
              Drop in your job{" "}
              <span className="text-slate-500">(or your favorite hobby)</span>.
            </p>
          </div>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black my-5"
            placeholder={"e.g. Amazon CEO"}
          />
          <div className="flex mb-5 items-center space-x-3">
            <Image src="/2-black.png" width={30} height={30} alt="1 icon" />
            <p className="text-left font-medium">Select your vibe.</p>
          </div>
          <div className="block">
            <DropDown vibe={vibe} setVibe={(newVibe) => setVibe(newVibe)} />
          </div>

          {/* Credit Warning */}
          {credits !== null && credits <= 3 && (
            <div
              className={`mt-6 p-3 rounded-lg border ${
                credits === 0
                  ? "bg-red-50 border-red-300"
                  : "bg-yellow-50 border-yellow-300"
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  credits === 0 ? "text-red-800" : "text-yellow-800"
                }`}
              >
                {credits === 0
                  ? "⚠️ No credits remaining! Add more credits to generate bios."
                  : `⚠️ Low credits: ${credits} remaining. Consider adding more.`}
              </p>
            </div>
          )}

          {/* Credit Cost Info */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Cost: <span className="font-semibold">1 credit</span> per
              generation
            </p>
          </div>

          {loading ? (
            <button
              className="bg-black rounded-xl text-white font-medium px-4 py-2 sm:mt-6 mt-4 hover:bg-black/80 w-full"
              disabled
            >
              <LoadingDots color="white" style="large" />
            </button>
          ) : (
            <button
              className={`rounded-xl text-white font-medium px-4 py-2 sm:mt-6 mt-4 w-full ${
                credits === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-black hover:bg-black/80"
              }`}
              onClick={(e) => generateBio(e)}
              disabled={credits === 0}
            >
              Generate your bio &rarr;
            </button>
          )}
        </div>
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{ duration: 2000 }}
        />
        <hr className="h-px bg-gray-700 border-1 dark:bg-gray-700" />
        <div className="space-y-10 my-10">
          {generatedBios && (
            <>
              <div>
                <h2
                  className="sm:text-4xl text-3xl font-bold text-slate-900 mx-auto"
                  ref={bioRef}
                >
                  Your generated bios
                </h2>
              </div>
              <div className="space-y-8 flex flex-col items-center justify-center max-w-xl mx-auto">
                {generatedBios
                  .substring(generatedBios.indexOf("1") + 3)
                  .split(/2\.|3\./)
                  .map((generatedBio) => {
                    return (
                      <div
                        className="bg-white rounded-xl shadow-md p-4 hover:bg-gray-100 transition cursor-copy border"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedBio);
                          toast("Bio copied to clipboard", {
                            icon: "✂️",
                          });
                        }}
                        key={generatedBio}
                      >
                        <p>{generatedBio}</p>
                      </div>
                    );
                  })}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
