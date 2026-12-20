export const sizes = ["XS","S","M","L","XL","2XL"] as const;
export const chest = ["31–34","34–37","38–41","42–45","46–49","50–53"];

export const fields = {
 personalEmail: ["Personal email","Email pribadi",254],
 phone: ["Phone number with country code","Nomor telepon dengan kode negara",26],
 street: ["Street name (Jalan)","Nama jalan",180],
 buildingNumber: ["House or building number","Nomor rumah atau gedung",40],
 unit: ["Building, floor or unit (optional)","Gedung, lantai atau unit (opsional)",120],
 rt: ["RT","RT",3],
 rw: ["RW","RW",3],
 postalCode: ["Postal code","Kode pos",5],
 village: ["Village (Desa / Kelurahan)","Desa / Kelurahan",90],
 district: ["District (Kecamatan)","Kecamatan",90],
 city: ["City or regency (Kota / Kabupaten)","Kota / Kabupaten",90],
 province: ["Province (Provinsi)","Provinsi",90],
} as const;
export type ContactKey=keyof typeof fields;
export const keys=Object.keys(fields) as ContactKey[];
export type KitData=Record<ContactKey|"tshirt"|"hoodie",string>;
export const blankKit=()=>Object.fromEntries([...keys,"tshirt","hoodie"].map(k=>[k,""])) as KitData;
export function invalidField(k:ContactKey,v:string,email:string,id=false){
 const t=(en:string,ind:string)=>id?ind:en;
 const label=fields[k][id?1:0];
 if(!v&&k==="unit")return "";
 if(!v||v.length>fields[k][2]||/\p{Cc}/u.test(v))return t("Check this field","Periksa kolom ini")+" ("+label+").";
 if(k==="personalEmail"&&(!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(v)||v.toLowerCase()===email.toLowerCase()||/@nusaputra\.ac\.id$/i.test(v)))
  return t("Use your personal email address outside the university.","Gunakan alamat email pribadi di luar universitas.");
 if(k==="phone"&&!/^\+[1-9]\d{7,14}$/.test(v.replace(/[ ().-]/g,"")))
  return t("Enter a phone number starting with + and the country code.","Masukkan nomor telepon dengan tanda + dan kode negara.");
 if((k==="rt"||k==="rw")&&!/^\d{1,3}$/.test(v))return t("Use one to three digits for ","Gunakan satu hingga tiga angka untuk ")+label+".";
 if(k==="postalCode"&&!/^\d{5}$/.test(v))return t("Enter your five-digit postal code.","Masukkan lima digit kode pos.");
 if(!/[\p{L}\p{N}]/u.test(v))return t("Check this field","Periksa kolom ini")+" ("+label+").";
 return "";
}
export const streetLine=(d:KitData)=>[d.street+" No. "+d.buildingNumber,d.unit].filter(Boolean).join(", ");
export const areaLine=(d:KitData)=>"RT "+d.rt+" / RW "+d.rw+", "+d.village+", "+d.district;
export const cityLine=(d:KitData)=>d.city+", "+d.province+" "+d.postalCode+", Indonesia";
