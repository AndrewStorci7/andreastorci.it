import React from "react";
import { useProjectContext } from "@providers";
import Image from "next/image";
import "@astyle/switchStyle.css";
import { CiBoxList } from "react-icons/ci";
import { HiMiniSquares2X2 } from "react-icons/hi2";

const Switch = () => {

    const { currentState, switchType } = useProjectContext()

    return (
        <div 
        className="pointer switch-container flex center row"
        onClick={switchType}>
            {/* <div className={`button ${currentState.type == 'list' ? '' : 'switched'}`} /> */}
            <div className={`switch-to-list center ${currentState.type == 'list' ? 'switch-selected' : ''}`}>
                {/* <Image width={25} height={25} src={'/svg/dev.svg'} alt="Dev" /> */}
                <CiBoxList className="fix-size" />
            </div>
            <div className={`switch-to-expand center ${currentState.type == 'expand' ? 'switch-selected' : ''}`}>
                {/* <Image width={25} height={25} src={'/svg/preview.svg'} alt="Preview" /> */}
                <HiMiniSquares2X2 className="fix-size" />
            </div>
        </div>
    )
}

export default Switch;