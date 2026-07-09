import React from "react";
// import NewsWrapper from "@components/edit/home/NewsWrapper";
import VisitLogWrapper from "@components/edit/home/VisitLogWrapper";

const HomePage = () => {

    return (
        <>
            {/* <h1>HomePage</h1>
            <div className="min-h-300px">
                <NewsWrapper className="center" />
            </div> */}
            <div className="h-fit">
                <VisitLogWrapper 
                    className="w-100i h-100i" 
                    title={"Storico visualizzazioni pagine"} 
                    type="visits" 
                    range="month" 
                />
                
            </div>
            <div className="h-fit">
                <VisitLogWrapper 
                    className="w-100i h-100i" 
                    title={"Paesi raggiunti"} 
                    // width={1000} 
                    type="country" 
                    range="week"
                />
            </div>
        </>
    );
}

export default HomePage;