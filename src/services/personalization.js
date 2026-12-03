// Authenticated personalization uses Firestore and security rules tied to request.auth.uid.
// Guests may save temporary data locally; it is not shared with signed-in users.
import {getApp} from 'firebase/app';
import {getFirestore,doc,getDoc,setDoc} from 'firebase/firestore';
const GUEST_KEY='taskflow:guest:favorites:v1';
function guest(){try{return JSON.parse(localStorage.getItem(GUEST_KEY)||'[]')}catch{return[]}}
export async function readFavorites(user){
 if(!user)return guest();
 const ref=doc(getFirestore(getApp()),'users',user.uid,'personalization','favorites');
 const snapshot=await getDoc(ref);return snapshot.exists()?(snapshot.data().ids||[]):[];
}
export async function writeFavorites(user,ids){
 if(!user){localStorage.setItem(GUEST_KEY,JSON.stringify(ids));return}
 const ref=doc(getFirestore(getApp()),'users',user.uid,'personalization','favorites');
 await setDoc(ref,{ids,updatedAt:new Date().toISOString()});
}
