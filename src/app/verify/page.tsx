import type {Metadata} from "next";
import Verification from "./Verification";

export const metadata:Metadata={
  title:"Verify a club ID | AWS Student Builder Club",
  description:"Check the current status of a Nusa Putra University AWS Student Builder Club ID.",
  robots:{index:false,follow:false},
  referrer:"no-referrer"
};

export default function VerifyPage(){return <Verification/>}
