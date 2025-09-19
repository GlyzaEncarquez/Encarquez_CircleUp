import { useContext } from "react";
import { CircleUp } from "../contexts/circleUp";

export function useCircle(){
    const context = useContext(CircleUp)

    if(!context){
        throw new Error('Outside the scope of the Circle Provider')
    }

    return context
}