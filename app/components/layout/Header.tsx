"use client";

import {
  Bell,
  Search,
  Bot,
  Hospital,
  Moon,
  Sun,
  Settings,
  ChevronDown,
  Wifi,
  ShieldCheck,
  CircleUserRound,
} from "lucide-react";

import { useState } from "react";

export default function Header() {

  const [dark, setDark] = useState(false);

  const today = new Date();

  return (

<header
className="
sticky
top-0
z-40
bg-white/95
backdrop-blur-md
border-b
border-slate-200
shadow-sm
">

<div className="px-8 py-4">

<div className="flex items-center justify-between">

{/* LEFT */}

<div>

<h1 className="text-3xl font-bold text-slate-800">

Good Morning, Administrator 👋

</h1>

<p className="text-sm text-slate-500 mt-1">

Enterprise Hospital Management Information System

</p>

</div>

{/* CENTER */}

<div className="hidden lg:flex w-[520px]">

<div className="relative w-full">

<Search
size={18}
className="
absolute
left-4
top-3.5
text-gray-400
"
/>

<input

placeholder="Search patient, file number, lab, invoice..."

className="
w-full
rounded-xl
border
border-slate-300
pl-12
pr-4
py-3
outline-none
focus:border-blue-500
focus:ring-2
focus:ring-blue-100
bg-slate-50
"

/>

</div>

</div>

{/* RIGHT */}

<div className="flex items-center gap-4">

{/* AI */}

<button
className="
flex
items-center
gap-2
rounded-xl
bg-gradient-to-r
from-blue-600
to-cyan-500
text-white
px-4
py-2
shadow
hover:scale-105
transition
"
>

<Bot size={18}/>

Clinical AI

</button>

{/* SHA */}

<div
className="
hidden
xl:flex
items-center
gap-2
rounded-xl
border
border-green-200
bg-green-50
px-3
py-2
"
>

<ShieldCheck
size={18}
className="text-green-600"
/>

<span
className="
text-sm
font-medium
text-green-700
"
>

SHA Connected

</span>

</div>

{/* QuickBooks */}

<div
className="
hidden
xl:flex
items-center
gap-2
rounded-xl
border
border-blue-200
bg-blue-50
px-3
py-2
"
>

<Wifi
size={18}
className="text-blue-600"
/>

<span
className="
text-sm
font-medium
text-blue-700
"
>

QuickBooks Sync

</span>

</div>

{/* Notifications */}

<button
className="
relative
rounded-xl
border
border-slate-300
p-3
hover:bg-slate-100
"
>

<Bell size={20}/>

<span
className="
absolute
-right-1
-top-1
h-5
w-5
rounded-full
bg-red-500
text-white
text-xs
flex
items-center
justify-center
"
>

4

</span>

</button>

{/* Theme */}

<button

onClick={()=>setDark(!dark)}

className="
rounded-xl
border
border-slate-300
p-3
hover:bg-slate-100
"

>

{dark ? <Sun size={20}/> : <Moon size={20}/>}

</button>

{/* Hospital */}

<div
className="
hidden
xl:flex
items-center
gap-2
border
border-slate-300
rounded-xl
px-3
py-2
"
>

<Hospital size={18}/>

County Referral Hospital

<ChevronDown size={16}/>

</div>

{/* User */}

<div
className="
flex
items-center
gap-3
rounded-xl
border
border-slate-300
px-3
py-2
cursor-pointer
hover:bg-slate-100
"
>

<CircleUserRound
size={38}
className="text-blue-600"
/>

<div>

<p className="font-semibold">

Administrator

</p>

<p
className="
text-sm
text-gray-500
"
>

Super Admin

</p>

</div>

<ChevronDown size={18}/>

</div>

</div>

</div>

{/* STATUS BAR */}

<div
className="
mt-4
grid
grid-cols-5
gap-4
"
>

<div className="rounded-xl bg-blue-50 border border-blue-200 p-3">

<p className="text-xs text-gray-500">

Today's Date

</p>

<p className="font-semibold">

{today.toLocaleDateString()}

</p>

</div>

<div className="rounded-xl bg-green-50 border border-green-200 p-3">

<p className="text-xs">

Hospital Status

</p>

<p className="font-semibold text-green-700">

Operational

</p>

</div>

<div className="rounded-xl bg-purple-50 border border-purple-200 p-3">

<p className="text-xs">

AI Engine

</p>

<p className="font-semibold">

Online

</p>

</div>

<div className="rounded-xl bg-orange-50 border border-orange-200 p-3">

<p className="text-xs">

Insurance

</p>

<p className="font-semibold">

SHA Connected

</p>

</div>

<div className="rounded-xl bg-cyan-50 border border-cyan-200 p-3">

<p className="text-xs">

Accounting

</p>

<p className="font-semibold">

QuickBooks Active

</p>

</div>

</div>

</div>

</header>

  );

}