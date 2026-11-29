(() => {
"use strict";
const $=id=>document.getElementById(id);
const OWNER="CicanGeorgeAlin",REPO="cican-dublin",REPOSITORY_ID="1432305209",BRANCH="main";
const SITE="https://cicangeorgealin.github.io/cican-dublin/";
const CATALOGUE_URL="../data/niah-registered-objects.json";
const PHOTO_INDEX_DIR="data/photo-index/by-object/";
const MAX_SOURCE_BYTES=15*1024*1024,MAX_PUBLIC_BYTES=80*1024,MAX_FULL_BYTES=64*1024,MAX_THUMB_BYTES=16*1024;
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
 $("object-results").innerHTML="";$("object-search").value=record.name||record.id;$("photo-preview").hidden=true;$("photo-preview").innerHTML="";updateTakeButton();loadPublishedPhotos(record.id);$("selected-object").scrollIntoView({behavior:"smooth",block:"center"});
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
  const full=await makeVariant(source,1280,55*1024,.68);
  const thumbnail=await makeVariant(source,360,12*1024,.62);
  const total=full.blob.size+thumbnail.blob.size;
  if(full.blob.size>MAX_FULL_BYTES||thumbnail.blob.size>MAX_THUMB_BYTES||total>MAX_PUBLIC_BYTES){
   throw Error("The full photo and thumbnail must fit within 80 KB together. Please retake the photograph in good light and avoid digital zoom.");
  }
  return{full,thumbnail,total};
 }finally{if(typeof source.close==="function")source.close();}
}
async function getObjectPhotoIndex(objectId){
 const safeObjectId=cleanId(objectId);
 const path=PHOTO_INDEX_DIR+safeObjectId+".json";
 try{
  const data=await github("/repos/"+OWNER+"/"+REPO+"/contents/"+path+"?ref="+BRANCH);
  if(data.encoding!=="base64"||!data.content)throw Error("The location photo index is not readable.");
  const index=JSON.parse(base64ToText(data.content));
  if(index.object_id!==objectId||!Array.isArray(index.photos))throw Error("The location photo index does not match the selected archive record.");
  return{index,path,sha:data.sha};
 }catch(error){
  if(String(error.message).includes("Not Found"))return{index:{schema_version:1,object_id:objectId,photos:[]},path,sha:null};
  throw error;
 }
}
async function publishPhotoAndIndex(assets,indexPath,indexText,message){
 const assetBlobs=await Promise.all(assets.map(async asset=>({path:asset.path,sha:(await github("/repos/"+OWNER+"/"+REPO+"/git/blobs",{method:"POST",body:JSON.stringify({content:bytesToBase64(asset.bytes),encoding:"base64"})})).sha})));
 const indexBlob=await github("/repos/"+OWNER+"/"+REPO+"/git/blobs",{method:"POST",body:JSON.stringify({content:textToBase64(indexText),encoding:"base64"})});
 for(let attempt=0;attempt<3;attempt++){
  const ref=await github("/repos/"+OWNER+"/"+REPO+"/git/ref/heads/"+BRANCH);
  const parentSha=ref.object.sha;
  const parent=await github("/repos/"+OWNER+"/"+REPO+"/git/commits/"+parentSha);
  const tree=await github("/repos/"+OWNER+"/"+REPO+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:parent.tree.sha,tree:[
   ...assetBlobs.map(asset=>({path:asset.path,mode:"100644",type:"blob",sha:asset.sha})),
   {path:indexPath,mode:"100644",type:"blob",sha:indexBlob.sha}
  ]})});
  const commit=await github("/repos/"+OWNER+"/"+REPO+"/git/commits",{method:"POST",body:JSON.stringify({message,tree:tree.sha,parents:[parentSha]})});
  try{
   await github("/repos/"+OWNER+"/"+REPO+"/git/refs/heads/"+BRANCH,{method:"PATCH",body:JSON.stringify({sha:commit.sha,force:false})});
   return commit;
  }catch(error){
   if(attempt===2||!/(fast.forward|non-fast-forward|reference update failed|422)/i.test(String(error.message)))throw error;
  }
 }
 throw Error("Could not publish the photo and its index after three branch update attempts.");
}
async function uploadPhoto(file){
 if(!state.selected)throw Error("Choose an archive entry first.");
 if(!state.token)throw Error("Connect GitHub before uploading.");
 if(!$("rights-confirm").checked)throw Error("Confirm that you took this photograph and have permission to publish it.");
 $("take-photo").disabled=true;
 try{
  status("Compressing photograph into small WebP files…");
  const variants=await optimise(file);
  const existingIndex=await getObjectPhotoIndex(state.selected.id);
  if(existingIndex.index.photos.length)throw Error("This archive entry already has its one primary founder photograph. Additional angles will be enabled with a separate storage tier.");
  const id=new Date().toISOString().replace(/[-:.TZ]/g,"").slice(0,14)+"-"+crypto.randomUUID().slice(0,8);
  const objectPath=cleanId(state.selected.id);
  const base="assets/founder-photos/"+objectPath+"/"+id;
  const fullPath=base+"-full.webp",thumbnailPath=base+"-thumb.webp";
  status("Preparing thumbnail ("+Math.round(variants.thumbnail.blob.size/1024)+" KB) and full photo ("+Math.round(variants.full.blob.size/1024)+" KB)…");
  const photo={id,object_id:state.selected.id,object_name:state.selected.name||"",photographer:"CICAN GEORGE ALIN",captured_at:new Date().toISOString(),caption:$("caption").value.trim(),mime_type:"image/webp",image_url:SITE+fullPath,thumbnail_url:SITE+thumbnailPath,size_bytes:variants.total,full_size_bytes:variants.full.blob.size,thumbnail_size_bytes:variants.thumbnail.blob.size,width:variants.full.width,height:variants.full.height,thumbnail_width:variants.thumbnail.width,thumbnail_height:variants.thumbnail.height,target_met:variants.full.target_met&&variants.thumbnail.target_met,rights_status:"FOUNDER_CREATED_PERMISSION_CONFIRMED",exif_removed:true};
  const current=await getObjectPhotoIndex(state.selected.id);
  if(current.index.photos.some(item=>item.id!==photo.id))throw Error("A founder photograph has already been published for this archive entry.");
  current.index.photos.unshift(photo);
  status("Publishing the photograph and its location index in one repository commit…");
  await publishPhotoAndIndex([
   {path:fullPath,bytes:await variants.full.blob.arrayBuffer()},
   {path:thumbnailPath,bytes:await variants.thumbnail.blob.arrayBuffer()}
  ],current.path,JSON.stringify(current.index,null,2),"Publish founder photo, thumbnail and index for "+state.selected.id);
  state.photos.unshift(photo);renderUploads();
  $("photo-preview").hidden=false;$("photo-preview").innerHTML='<a href="'+esc(photo.image_url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(photo.thumbnail_url)+'" alt="Published thumbnail"></a><p>Published · thumbnail + full photo · '+Math.round(photo.size_bytes/1024)+' KB total</p>';
  $("caption").value="";$("photo-input").value="";
  status("Photograph published successfully. It will appear on the archive entry after GitHub Pages deploys.","success");
 }finally{updateTakeButton();}
}
function renderUploads(){
 $("upload-count").textContent=state.photos.length+" UPLOADED";
 $("upload-list").innerHTML=state.photos.map(p=>'<a class="upload-row" href="'+esc(p.image_url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(p.thumbnail_url||p.image_url)+'" alt=""><span><b>'+esc(p.object_name||p.object_id)+'</b><small>'+new Date(p.captured_at).toLocaleString()+" · "+Math.round(p.size_bytes/1024)+" KB"+'</small></span><strong>OPEN ↗</strong></a>').join("")||'<p class="muted">Your successful uploads will appear here.</p>';
}
async function loadPublishedPhotos(objectId){
 if(!objectId){state.photos=[];renderUploads();return;}
 try{
  const response=await fetch("../"+PHOTO_INDEX_DIR+encodeURIComponent(cleanId(objectId))+".json",{cache:"no-cache"});
  if(!response.ok&&response.status!==404)throw Error("Location photo index HTTP "+response.status);
  const data=response.ok?await response.json():{object_id:objectId,photos:[]};
  if(state.selected&&state.selected.id===objectId){
   state.photos=Array.isArray(data.photos)?data.photos.slice(0,30):[];
   renderUploads();
  }
 }catch(error){console.warn("Location photo history could not be loaded",error);}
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
 bind();loadCatalogue();
}
init();
})();