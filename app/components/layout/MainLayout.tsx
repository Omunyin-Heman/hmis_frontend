"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";

export default function MainLayout({

children,

}:{

children:React.ReactNode;

}){

return(

<div>

<Sidebar/>

<div className="ml-80 mr-6 mt-5">

<Header/>

<div className="mt-8">

{children}

</div>

</div>

</div>

);

}