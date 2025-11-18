import { Menu, Transition } from "@headlessui/react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/20/solid";
import { Fragment } from "react";

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export type PlatformType = "Twitter/X" | "LinkedIn" | "Instagram" | "Facebook" | "TikTok" | "Threads";

export interface PlatformConfig {
  name: PlatformType;
  charLimit: number;
  description: string;
}

interface PlatformDropDownProps {
  platform: PlatformType;
  setPlatform: (platform: PlatformType) => void;
}

export const platforms: PlatformConfig[] = [
  { name: "Twitter/X", charLimit: 160, description: "Short and punchy" },
  { name: "LinkedIn", charLimit: 220, description: "Professional focus" },
  { name: "Instagram", charLimit: 150, description: "Visual and engaging" },
  { name: "Facebook", charLimit: 101, description: "Personal and friendly" },
  { name: "TikTok", charLimit: 80, description: "Fun and creative" },
  { name: "Threads", charLimit: 500, description: "Conversational" },
];

export default function PlatformDropDown({ platform, setPlatform }: PlatformDropDownProps) {
  const currentPlatform = platforms.find(p => p.name === platform);

  return (
    <Menu as="div" className="relative block text-left w-full">
      <div>
        <Menu.Button className="inline-flex w-full justify-between items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-black">
          <span>
            {platform}
            <span className="text-slate-500 text-xs ml-2">
              ({currentPlatform?.description})
            </span>
          </span>
          <ChevronUpIcon
            className="-mr-1 ml-2 h-5 w-5 ui-open:hidden"
            aria-hidden="true"
          />
          <ChevronDownIcon
            className="-mr-1 ml-2 h-5 w-5 hidden ui-open:block"
            aria-hidden="true"
          />
        </Menu.Button>
      </div>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items
          className="absolute left-0 z-10 mt-2 w-full origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
          key={platform}
        >
          <div className="">
            {platforms.map((platformItem) => (
              <Menu.Item key={platformItem.name}>
                {({ active }) => (
                  <button
                    onClick={() => setPlatform(platformItem.name)}
                    className={classNames(
                      active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                      platform === platformItem.name ? "bg-gray-200" : "",
                      "px-4 py-2 text-sm w-full text-left flex items-center space-x-2 justify-between"
                    )}
                  >
                    <span>
                      {platformItem.name}
                      <span className="text-slate-500 text-xs ml-2">
                        ({platformItem.description})
                      </span>
                    </span>
                    {platform === platformItem.name ? (
                      <CheckIcon className="w-4 h-4 text-bold" />
                    ) : null}
                  </button>
                )}
              </Menu.Item>
            ))}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
