import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc,
  query, orderBy, limit, onSnapshot, serverTimestamp, runTransaction,
  where, getDocs, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
const configured = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("PASTE_") &&
  firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("PASTE_");
const setupPanel=$("setupPanel"), spacePanel=$("spacePanel"), chatPanel=$("chatPanel");
let auth, db, currentUser=null, currentSpace=null, stopMessages=null, stopPresence=null, stopTyping=null;
let typingTimer=null, lastTypingWrite=0;

function notice(id,msg,type=""){const el=$(id);el.textContent=msg;el.className="notice"+(type?" "+type:"");}
function show(el){el.classList.remove("hidden");}
function hide(el){el.classList.add("hidden");}
function friendlyError(e){
 const map={
  "auth/email-already-in-use":"This email already has an account. Please log in.",
  "auth/invalid-credential":"Email or password is incorrect.",
  "auth/weak-password":"Use a password with at least 6 characters.",
  "auth/invalid-email":"Please enter a valid email address.",
  "permission-denied":"Firebase blocked this action. Check that Firestore rules are published.",
  "unavailable":"Network unavailable. Please try again."
 };
 return map[e.code]||e.message||"Something went wrong. Please try again.";
}
function cleanCode(){return Math.random().toString(36).slice(2,10).toUpperCase();}
function showAuth(){show(setupPanel);hide(spacePanel);hide(chatPanel);}
function showSpaces(){hide(setupPanel);show(spacePanel);hide(chatPanel);}
function showChat(){hide(setupPanel);hide(spacePanel);show(chatPanel);}
function formatTime(ts){if(!ts?.toDate)return "just now";return ts.toDate().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});}

if(!configured){
 notice("authNotice","Firebase is not configured yet. Follow FIREBASE_SETUP.md, paste your web-app config into firebase-config.js, then reload this page.","error");
 $("loginForm").querySelectorAll("input,button").forEach(x=>x.disabled=true);
 $("signupForm").querySelectorAll("input,button").forEach(x=>x.disabled=true);
} else {
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
}

document.querySelectorAll(".private-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".private-tab").forEach(b=>b.classList.toggle("active",b===btn));
 $("loginForm").classList.toggle("hidden",btn.dataset.tab!=="login");
 $("signupForm").classList.toggle("hidden",btn.dataset.tab!=="signup");
}));

$("signupForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!auth)return;
 const name=$("signupName").value.trim(),email=$("signupEmail").value.trim(),password=$("signupPassword").value;
 try{const cred=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(cred.user,{displayName:name});notice("authNotice","Account created. Welcome, "+name+"!","success");}
 catch(err){notice("authNotice",friendlyError(err),"error");}
});
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!auth)return;
 try{await signInWithEmailAndPassword(auth,$("loginEmail").value.trim(),$("loginPassword").value);}
 catch(err){notice("authNotice",friendlyError(err),"error");}
});
$("logoutBtn").addEventListener("click",async()=>{await signOut(auth);});
$("createSpaceForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;
 const name=$("spaceName").value.trim()||"Our little universe",spaceId=crypto.randomUUID(),inviteCode=cleanCode()+cleanCode().slice(0,2);
 try{
  await setDoc(doc(db,"spaces",spaceId),{name,ownerUid:currentUser.uid,members:[currentUser.uid],inviteCode,createdAt:serverTimestamp()});
  await setDoc(doc(db,"invites",inviteCode),{spaceId,createdBy:currentUser.uid,createdAt:serverTimestamp()});
  await openSpace(spaceId);
 }catch(err){notice("spaceNotice",friendlyError(err),"error");}
});
$("joinSpaceForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;
 const code=$("inviteCode").value.trim().toUpperCase();
 try{
  const inviteSnap=await getDoc(doc(db,"invites",code));
  if(!inviteSnap.exists())throw new Error("Invitation not found. Check the code with your partner.");
  const spaceId=inviteSnap.data().spaceId;
  await runTransaction(db,async tx=>{
   const ref=doc(db,"spaces",spaceId),snap=await tx.get(ref);
   if(!snap.exists())throw new Error("This private space no longer exists.");
   const members=snap.data().members||[];
   if(members.includes(currentUser.uid))return;
   if(members.length>=2)throw new Error("This space already has two members.");
   tx.update(ref,{members:[...members,currentUser.uid]});
  });
  await openSpace(spaceId);
 }catch(err){notice("spaceNotice",friendlyError(err),"error");}
});

async function openSpace(spaceId){
 const snap=await getDoc(doc(db,"spaces",spaceId));
 if(!snap.exists())throw new Error("Private space not found.");
 const data=snap.data();
 if(!(data.members||[]).includes(currentUser.uid))throw new Error("You are not a member of this space.");
 currentSpace={id:spaceId,...data};
 $("currentSpaceName").textContent=data.name||"Our little universe";
 $("inviteCodeDisplay").textContent=data.inviteCode||"";
 $("inviteStrip").classList.toggle("hidden",!data.inviteCode);
 showChat();startMessages();startPresence();startTyping();
}
function stopListeners(){[stopMessages,stopPresence,stopTyping].forEach(fn=>{if(fn)fn();});stopMessages=stopPresence=stopTyping=null;}
function startMessages(){
 if(stopMessages)stopMessages();
 const q=query(collection(db,"spaces",currentSpace.id,"messages"),orderBy("createdAt","asc"),limit(150));
 stopMessages=onSnapshot(q,snap=>{
  const list=$("messageList");list.innerHTML="";
  if(snap.empty){list.innerHTML='<div class="empty-chat"><span>💗</span><h3>Your little conversation starts here.</h3><p>Send the first message whenever you are ready.</p></div>';return;}
  snap.forEach(d=>{
   const m=d.data(),mine=m.senderUid===currentUser.uid,el=document.createElement("article");
   el.className="message "+(mine?"mine":"theirs");
   const author=document.createElement("div");author.className="message-author";author.textContent=mine?"You":(m.senderName||"Your person");
   const body=document.createElement("div");body.className="message-body";body.textContent=m.text||"";
   const meta=document.createElement("div");meta.className="message-meta";meta.textContent=formatTime(m.createdAt);
   el.append(author,body,meta);list.appendChild(el);
  });
  list.scrollTop=list.scrollHeight;
 },err=>notice("spaceNotice",friendlyError(err),"error"));
}
async function sendMessage(text){
 if(!text||!currentSpace)return;
 await addDoc(collection(db,"spaces",currentSpace.id,"messages"),{
  text,senderUid:currentUser.uid,senderName:currentUser.displayName||"Someone",createdAt:serverTimestamp()
 });
 await setDoc(doc(db,"spaces",currentSpace.id,"presence",currentUser.uid),{typing:false,lastSeen:serverTimestamp(),displayName:currentUser.displayName||"Someone"},{merge:true});
}
$("messageForm").addEventListener("submit",async e=>{
 e.preventDefault();const input=$("messageInput"),text=input.value.trim();if(!text)return;
 input.value="";input.style.height="auto";
 try{await sendMessage(text);}catch(err){notice("spaceNotice",friendlyError(err),"error");input.value=text;}
});
$("messageInput").addEventListener("input",async()=>{
 const el=$("messageInput");el.style.height="auto";el.style.height=Math.min(el.scrollHeight,120)+"px";
 if(!currentSpace||!currentUser)return;
 const now=Date.now();if(now-lastTypingWrite<1800)return;lastTypingWrite=now;
 try{await setDoc(doc(db,"spaces",currentSpace.id,"presence",currentUser.uid),{typing:true,lastSeen:serverTimestamp(),displayName:currentUser.displayName||"Someone"},{merge:true});}catch{}
 clearTimeout(typingTimer);typingTimer=setTimeout(async()=>{try{await updateDoc(doc(db,"spaces",currentSpace.id,"presence",currentUser.uid),{typing:false,lastSeen:serverTimestamp()});}catch{}},2500);
});
function startPresence(){
 if(stopPresence)stopPresence();
 const q=collection(db,"spaces",currentSpace.id,"presence");
 stopPresence=onSnapshot(q,snap=>{
  const other=snap.docs.map(d=>({id:d.id,...d.data()})).find(x=>x.id!==currentUser.uid);
  $("partnerStatus").textContent=other?(other.typing?"typing…":"Your private space · "+(other.lastSeen?.toDate?"last seen "+formatTime(other.lastSeen):"connected")):"Waiting for your person to join 💗";
 });
 setDoc(doc(db,"spaces",currentSpace.id,"presence",currentUser.uid),{typing:false,lastSeen:serverTimestamp(),displayName:currentUser.displayName||"Someone"},{merge:true}).catch(()=>{});
}
function startTyping(){
 if(stopTyping)stopTyping();
 stopTyping=onSnapshot(collection(db,"spaces",currentSpace.id,"presence"),snap=>{
  const other=snap.docs.map(d=>({id:d.id,...d.data()})).find(x=>x.id!==currentUser.uid);
  $("typingLine").textContent=other?.typing?(other.displayName||"Your person")+" is typing…":"";
 });
}
$("copyInviteBtn").addEventListener("click",async()=>{
 const code=currentSpace?.inviteCode;if(!code)return;
 try{await navigator.clipboard.writeText(code);$("copyInviteBtn").textContent="Copied!";setTimeout(()=>$("copyInviteBtn").textContent="Copy invite code",1600);}
 catch{$("copyInviteBtn").textContent="Code: "+code;}
});
$("leaveChatBtn").addEventListener("click",()=>{stopListeners();currentSpace=null;showSpaces();});
if (auth) onAuthStateChanged(auth, async user=>{
 currentUser=user;
 if(!user){stopListeners();showAuth();return;}
 showSpaces();
 // Restore spaces this account belongs to, if any.
 try{
  const q=query(collection(db,"spaces"),where("members","array-contains",user.uid));
  const snaps=await getDocs(q);
  if(!snaps.empty){
   const choices=snaps.docs.map(d=>({id:d.id,...d.data()}));
   if(choices.length===1)await openSpace(choices[0].id);
   else notice("spaceNotice","You belong to "+choices.length+" spaces. This starter version opens the first one automatically.","success");
  }
 }catch(err){notice("spaceNotice","Signed in. Create a space or join with an invitation code. "+friendlyError(err),"");}
});
