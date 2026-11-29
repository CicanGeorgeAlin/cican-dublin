(() => {
"use strict";
const $=id=>document.getElementById(id);
const OWNER="CicanGeorgeAlin",REPO="cican-dublin",REPOSITORY_ID="1432305209",BRANCH="main";
const SITE="https://cicangeorgealin.github.io/cican-dublin/";
const CATALOGUE_URL="../data/niah-registered-objects.json";
const MANIFEST_PATH="data/founder-photos.json";
const MAX_SOURCE_BYTES=15*1024*1024;
const state={records:[],selected:null,token:null,photos:[],deviceCode:null,pollTimer:null};
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cleanId=value=>String(value||"").replace(/[^A-Za-z0-9_-]/g,"-").slice(0,100);
function status(message,kind="info"){$("status").textContent=message;$("status").dataset.kind=kind;}
function authHeaders(){if(!state.token)throw Error("Connect GitHub before uploading.");return{"Authorization":"Bearer "+state.token,"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"};}
async function github(path,options={}){const response=await fetch("https://api.github.com"+path,{...options,headers:{...authHeaders(),...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.message||("GitHub API returned "+response.status));return data;}
function bytesToBase64(buffer){const bytes=new Uint8Array(buffer);let binary="";const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+chunk,bytes.length)));return btoa(binary);}
function textToBase64(value){return bytesToBase64(new TextEncoder().encode(value).buffer);}
function base64ToText(value){const binary=atob(String(value||"").replace(/\s/g,""));const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));return new TextDecoder().decode(bytes);}
async function connect(){
 const clientId=$("client-id").value.trim();if(!clientId){status("Enter the GitHub App Client ID first.","warning");$("client-id").focus();return;}
 localStorage.setItem("cican-photo-client-id",clientId);
 $("connect-github").disabled=true;$("connect-github").textContent="CONNECTING…";
 try{
  status("Requesting a secure one-time GitHub authorisation…");
  const response=await fetch("https://github.com/login/device/code",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:clientId,scope:"offline_access"})});
  const device=await response.json();if(!response.ok||!device.device_code)throw Error(device.error_description||device.error||"GitHub device authorisation could not start.");
  state.deviceCode=device.device_code;$("device-auth").hidden=false;$("user-code").textContent=device.user_code;$("verify-link").href=device.verification_uri||"https://github.com/login/device";$("auth-message").textContent="Code expires in about "+Math.round(device.expires_in/60)+" minutes. Approve the app, then leave this page open.";
  status("Open GitHub, enter the displayed code and approve CICAN Dublin photo publishing.","warning");
  pollToken(clientId,device.device_code,Math.max(5,device.interval||5),Date.now()+device.expires_in*1000);
 }catch(error){$("connect-github").disabled=false;$("connect-github").textContent="CONNECT GITHUB";status("Connection could not start: "+error.message,"error");}
}
function pollToken(clientId,deviceCode,interval,expiresAt){
 clearTimeout(state.pollTimer);
 state.pollTimer=setTimeout(async()=>{
  if(Date.now()>expiresAt){$("connect-github").disabled=false;$("connect-github").textContent="CONNECT GITHUB";$("auth-message").textContent="The code expired. Connect again to get a new code.";return;}
  try{
   const response=await fetch("https://github.com/login/oauth/access_token",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:clientId,device_code:deviceCode,grant_type:"urn:ietf:params:oauth:grant-type:device_code",repository_id:REPOSITORY_ID})});
   const data=await response.json();
   if(data.access_token){state.token=data.access_token;clearTimeout(state.pollTimer);await verifyRepository();$("device-auth").hidden=true;$("connection-state").textContent="CONNECTED";$("connection-state").dataset.state="connected";$("connect-github").textContent="CONNECTED";$("connect-github").disabled=true;updateTakeButton();status("GitHub connected. Select a building and take your photograph.","success");return;}
   if(data.error==="authorization_pending"){ $("auth-message").textContent="Waiting for your approval…";pollToken(clientId,deviceCode,interval,expiresAt);return;}
   if(data.error==="slow_down"){pollToken(clientId,deviceCode,interval+5,expiresAt);return;}
   if(data.error)throw Error(data.error_description||data.error);
   pollToken(clientId,deviceCode,interval,expiresAt);
  }catch(error){$("connect-github").disabled=false;$("connect-github").textContent="TRY CONNECTING AGAIN";status("GitHub authorisation failed: "+error.message,"error");}
 },interval*1000);
}
async function verifyRepository(){
 const data=await github("/repos/"+OWNER+"/"+REPO);
 if(data.full_name!==OWNER+"/"+REPO)throw Error("The connected GitHub account cannot access the CICAN Dublin repository.");
 if(data.permissions&&data.permissions.push===false)throw Error("The GitHub App needs Contents: Read and write permission on this repository.");
}
function searchable(r){return[r.id,r.name,r.address,r.district,r.national_inventory_reference,r.townland].map(x=>String(x??"")).join(" ").toLowerCase();}
function renderSearch(){
 const q=$("object-search").value.trim().toLowerCase();
 const found=state.records.filter(r=>!q||searchable(r).includes(q)).slice(0,35);
 $("object-results").innerHTML=found.map(r=>'<button class="object-row" type="button" data-id="'+esc(r.id)+'"><b>'+esc(r.name||"Unnamed archive entry")+'</b><small>'+esc(r.id)+' · '+(r.national_inventory_reference?"NIAH "+esc(r.national_inventory_reference):"Archive record")+'</small><span>'+esc([r.address,r.district].filter(Boolean).join(" · "))+'</span></button>').join("")||'<p class="muted">No matching archive entry. Try a street name or NIAH number.</p>';
 document.querySelectorAll("[data-id]").forEach(button=>button.addEventListener("click",()=>selectObject(button.dataset.id)));
}
function selectObject(id){
 const record=state.records.find(r=>r.id===id);if(!record)return;
 state.selected=record;$("selected-object").hidden=false;$("selected-name").textContent=record.name||"Unnamed archive entry";$("selected-meta").textContent=[record.id,record.national_inventory_reference?"NIAH "+record.national_inventory_reference:null,record.address,record.district].filter(Boolean).join(" · ");
 $("object-results").innerHTML="";$("object-search").value=record.name||record.id;$("photo-preview").hidden=true;$("photo-preview").innerHTML="";updateTakeButton();$("selected-object").scrollIntoView({behavior:"smooth",block:"center"});
}
function updateTakeButton(){$("take-photo").disabled=!(state.selected&&state.token&&$("rights-confirm").checked);$("take-photo").textContent=state.token?"TAKE PHOTOGRAPH":"CONNECT GITHUB TO UPLOAD";}
function canvasBlob(canvas,quality){if(typeof canvas.convertToBlob==="function")return canvas.convertToBlob({type:"image/webp",quality});return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("WebP encoding failed.")),"image/webp",quality));}
async function decode(file){if(typeof createImageBitmap==="function")return createImageBitmap(file,{imageOrientation:"from-image"});const url=URL.createObjectURL(file);try{return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Could not read this photograph."));img.src=url;});}finally{URL.revokeObjectURL(url);}}
async function makeVariant(source,maxEdge,targetBytes,initialQuality){
 const sw=source.width||source.naturalWidth,sh=source.height||source.naturalHeight;if(!sw||!sh)throw Error("Photograph has invalid dimensions.");
 let scale=Math.min(1,maxEdge/Math.max(sw,sh)),quality=initialQuality,last;
 for(let attempt=0;attempt<14;attempt++){
  const width=Math.max(1,Math.round(sw*scale)),height=Math.max(1,Math.round(sh*scale));
  const canvas=typeof OffscreenCanvas==="function"?new OffscreenCanvas(width,height):document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Image compression is unavailable.");
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.drawImage(source,0,0,width,height);
  const blob=await canvasBlob(canvas,quality);if(blob.type!=="image/webp")throw Error("This browser cannot create WebP files.");
  last={blob,width,height,target_met:blob.size<=targetBytes};
  if(blob.size<=targetBytes)return last;
  if(quality>0.4)quality=Math.max(.4,quality-.08);else{scale*=.82;quality=initialQuality;}
 }
 if(last.blob.size>300*1024)throw Error("This image could not be reduced below 300 KB. Please retake it with less digital zoom.");
 return last;
}
async function optimise(file){
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("Use a JPEG, PNG or WebP photograph.");
 if(file.size>MAX_SOURCE_BYTES)throw Error("The original photo is over 15 MB. Reduce it on the phone and try again.");
 const source=await decode(file);
 try{
  const detail=await makeVariant(source,1440,120*1024,.74);
  const thumbnail=await makeVariant(source,360,18*1024,.60);
  return{detail,thumbnail};
 }finally{if(typeof source.close==="function")source.close();}
}
async function getManifest(){
 try{
  const data=await github("/repos/"+OWNER+"/"+REPO+"/contents/"+MANIFEST_PATH+"?ref="+BRANCH);
  if(data.encoding!=="base64"||!data.content)throw Error("The photo manifest is not readable.");
  return{manifest:JSON.parse(base64ToText(data.content)),sha:data.sha};
 }catch(error){if(String(error.message).includes("Not Found"))return{manifest:{schema_version:1,photos:[]},sha:null};throw error;}
}
async function putFile(path,bytesOrText,isText,message,sha){
 const content=isText?textToBase64(bytesOrText):bytesToBase64(bytesOrText);
 const body={message,content,branch:BRANCH};if(sha)body.sha=sha;
 return github("/repos/"+OWNER+"/"+REPO+"/contents/"+path,{method:"PUT",body:JSON.stringify(body)});
}
async function uploadPhoto(file){
 if(!state.selected)throw Error("Choose an archive entry first.");
 if(!state.token)throw Error("Connect GitHub before uploading.");
 if(!$("rights-confirm").checked)throw Error("Confirm that you took this photograph and have permission to publish it.");
 $("take-photo").disabled=true;
 try{
  status("Compressing photograph into small WebP files…");
  const variants=await optimise(file);
  const id=new Date().toISOString().replace(/[-:.TZ]/g,"").slice(0,14)+"-"+crypto.randomUUID().slice(0,8);
  const objectPath=cleanId(state.selected.id);
  const base="assets/founder-photos/"+objectPath+"/"+id;
  status("Uploading compressed photograph ("+Math.round(variants.detail.blob.size/1024)+" KB detail; "+Math.round(variants.thumbnail.blob.size/1024)+" KB thumbnail)…");
  await putFile(base+"-detail.webp",await variants.detail.blob.arrayBuffer(),false,"Add founder photo detail for "+state.selected.id);
  await putFile(base+"-thumb.webp",await variants.thumbnail.blob.arrayBuffer(),false,"Add founder photo thumbnail for "+state.selected.id);
  const photo={id,object_id:state.selected.id,object_name:state.selected.name||"",photographer:"CICAN GEORGE ALIN",captured_at:new Date().toISOString(),caption:$("caption").value.trim(),mime_type:"image/webp",detail_url:SITE+base+"-detail.webp",thumbnail_url:SITE+base+"-thumb.webp",detail_size_bytes:variants.detail.blob.size,thumbnail_size_bytes:variants.thumbnail.blob.size,detail_width:variants.detail.width,detail_height:variants.detail.height,thumbnail_width:variants.thumbnail.width,thumbnail_height:variants.thumbnail.height,detail_target_met:variants.detail.target_met,thumbnail_target_met:variants.thumbnail.target_met,rights_status:"FOUNDER_CREATED_PERMISSION_CONFIRMED",exif_removed:true};
  let saved=false,lastError;
  for(let attempt=0;attempt<3&&!saved;attempt++){
   const current=await getManifest();current.manifest.photos.unshift(photo);
   try{await putFile(MANIFEST_PATH,JSON.stringify(current.manifest,null,2),true,"Publish founder photograph for "+state.selected.id,current.sha);saved=true;}
   catch(error){lastError=error;if(!String(error.message).includes("sha")&&!String(error.message).includes("409"))throw error;}
  }
  if(!saved)throw lastError||Error("Photo files uploaded, but the public photo index could not be updated. Retry the upload index step.");
  state.photos.unshift(photo);renderUploads();
  $("photo-preview").hidden=false;$("photo-preview").innerHTML='<img src="'+esc(photo.detail_url)+'" alt="Published photograph"><p>Published · '+Math.round(photo.detail_size_bytes/1024)+' KB detail · '+Math.round(photo.thumbnail_size_bytes/1024)+' KB thumbnail</p>';
  $("caption").value="";$("photo-input").value="";
  status("Photograph published successfully. It will appear on the archive entry after GitHub Pages deploys.","success");
 }finally{updateTakeButton();}
}
function renderUploads(){
 $("upload-count").textContent=state.photos.length+" UPLOADED";
 $("upload-list").innerHTML=state.photos.map(p=>'<a class="upload-row" href="'+esc(p.detail_url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(p.thumbnail_url)+'" alt=""><span><b>'+esc(p.object_name||p.object_id)+'</b><small>'+new Date(p.captured_at).toLocaleString()+" · "+Math.round(p.detail_size_bytes/1024)+" KB"+'</small></span><strong>OPEN ↗</strong></a>').join("")||'<p class="muted">Your successful uploads will appear here.</p>';
}
async function loadPublishedPhotos(){
 try{const response=await fetch("../data/founder-photos.json",{cache:"no-cache"});if(!response.ok)throw Error("Photo index HTTP "+response.status);const data=await response.json();state.photos=Array.isArray(data.photos)?data.photos.slice(0,30):[];renderUploads();}
 catch(error){console.warn("Published photo history could not be loaded",error);}
}
async function loadCatalogue(){
 try{const response=await fetch(CATALOGUE_URL,{cache:"no-cache"});if(!response.ok)throw Error("Catalogue HTTP "+response.status);state.records=await response.json();$("catalogue-count").textContent=state.records.length.toLocaleString()+" ENTRIES";renderSearch();
  const preselected=new URLSearchParams(location.search).get("object");if(preselected&&state.records.some(r=>r.id===preselected))selectObject(preselected);
 }catch(error){status("The archive catalogue could not load: "+error.message,"error");}
}
function bind(){
 $("save-client").addEventListener("click",()=>{const value=$("client-id").value.trim();if(!value){status("Paste the GitHub App Client ID first.","warning");return;}localStorage.setItem("cican-photo-client-id",value);status("Client ID saved on this device.","success");});
 $("connect-github").addEventListener("click",connect);
 $("object-search").addEventListener("input",renderSearch);
 $("rights-confirm").addEventListener("change",updateTakeButton);
 $("take-photo").addEventListener("click",()=>{if(!state.token){status("Connect GitHub first.","warning");return;}if(!state.selected){status("Choose a building first.","warning");return;}if(!$("rights-confirm").checked){status("Confirm the photo permission first.","warning");return;}$("photo-input").click();});
 $("photo-input").addEventListener("change",async event=>{const file=event.target.files&&event.target.files[0];if(!file)return;try{await uploadPhoto(file);}catch(error){status("Upload failed: "+error.message,"error");}finally{$("photo-input").value="";updateTakeButton();}});
}
function init(){
 $("client-id").value=localStorage.getItem("cican-photo-client-id")||"";
 bind();loadCatalogue();loadPublishedPhotos();
}
init();
})();