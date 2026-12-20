"use client";
import React from "react";
import {DEFAULT_CLUB_DATA} from "@/data/seed";

export function ClubDataProvider({children}:{children:React.ReactNode}) {return <>{children}</>}
export function useClubData(){return {data:DEFAULT_CLUB_DATA,loading:false}}
