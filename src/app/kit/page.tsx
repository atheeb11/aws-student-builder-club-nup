import type {Metadata} from "next";
import KitForm from "./KitForm";
import "./kit.css";

export const metadata:Metadata={title:"AWS Student Builder Kit | Nusa Putra University",description:"Verify your club membership and register for the AWS Student Builder Kit.",robots:{index:false,follow:false}};
export default function KitPage(){return <KitForm/>}
