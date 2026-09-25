"use client";

export default function LiveStatus(){

return(

<div className="flex items-center gap-2">

<div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"/>

<span className="text-green-700 font-semibold">

LIVE

</span>

</div>

);

}