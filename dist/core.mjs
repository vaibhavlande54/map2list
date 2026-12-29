export const categories={
 hospitals:{label:'Hospitals',queries:[['amenity','hospital'],['healthcare','hospital']]},
 clinics:{label:'Clinics',queries:[['amenity','clinic'],['healthcare','clinic']]},
 doctors:{label:'Doctors / practices',queries:[['amenity','doctors'],['healthcare','doctor']]},
 dentists:{label:'Dental clinics',queries:[['amenity','dentist'],['healthcare','dentist']]},
 pharmacies:{label:'Pharmacies',queries:[['amenity','pharmacy'],['healthcare','pharmacy']]},
 labs:{label:'Diagnostic labs',queries:[['healthcare','laboratory']]},
 schools:{label:'Schools / colleges',queries:[['amenity','school'],['amenity','college'],['amenity','university']]},
 food:{label:'Restaurants / cafés',queries:[['amenity','restaurant'],['amenity','cafe'],['amenity','fast_food']]},
 hotels:{label:'Hotels / guest houses',queries:[['tourism','hotel'],['tourism','guest_house']]},
 shops:{label:'Supermarkets / stores',queries:[['shop','supermarket'],['shop','convenience'],['shop','department_store']]},
 auto:{label:'Auto workshops',queries:[['shop','car_repair'],['shop','motorcycle_repair'],['shop','tyres']]},
 fitness:{label:'Gyms / fitness',queries:[['leisure','fitness_centre'],['leisure','sports_centre']]},
 salons:{label:'Salons / spas',queries:[['shop','hairdresser'],['shop','beauty'],['leisure','spa']]},
 companies:{label:'Company offices',queries:[['office','company'],['office','it'],['office','consulting']]}
};
export const MAX_RESULTS=200;
export const DATA_ENDPOINT='https://overpass.private.coffee/api/interpreter';
export const clean=x=>String(x??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,1000);
export function buildQuery(lat,lon,km,keys) {
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!Number.isFinite(km)||km<0.25||km>5)throw Error('Choose a valid location and radius of 0.25–5 km.');
 if(!Array.isArray(keys)||!keys.length||keys.length>6||keys.some(k=>!Object.hasOwn(categories,k)))throw Error('Select one to six categories.');
 const around=`around:${Math.round(km*1000)},${lat.toFixed(5)},${lon.toFixed(5)}`;
 const selectors=[...new Set(keys.flatMap(k=>categories[k].queries.map(([a,b])=>`nwr["${a}"="${b}"](${around});`)))];
 return `[out:json][timeout:25];(${selectors.join('')});out center tags ${MAX_RESULTS+1};`;
}
function category(t,keys){return keys.filter(k=>categories[k]?.queries.some(([a,b])=>t[a]===b)).map(k=>categories[k].label).join('; ');}
function address(t){return clean(t['addr:full']||[t['addr:housenumber'],t['addr:street'],t['addr:suburb'],t['addr:city']||t['addr:town']||t['addr:village'],t['addr:postcode']].filter(Boolean).join(', '));}
function emails(raw){return clean(raw).split(/[;,]/).map(s=>s.trim()).filter(s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)).join('; ');}
function phones(raw){return clean(raw).split(/[;,]/).map(s=>s.trim()).filter(s=>/^[+\d() .-]+$/.test(s)&&s.replace(/\D/g,'').length>=7&&s.replace(/\D/g,'').length<=17).join('; ');}
function url(raw){try{const u=new URL(clean(raw).split(';')[0]);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
export function distance(lat,lon,a,b){const r=Math.PI/180,x=(a-lat)*r,y=(b-lon)*r;return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.sin(x/2)**2+Math.cos(lat*r)*Math.cos(a*r)*Math.sin(y/2)**2)));}
export function normalize(data,keys,{area='',lat,lon,km,observedAt=new Date().toISOString(),source='OpenStreetMap'}={}){
 if(!data||!Array.isArray(data.elements))throw Error('Expected an Overpass JSON result with an elements array.');
 const seen=new Set(),rows=[];let unnamed=0,duplicates=0,excluded=0;
 for(const el of data.elements){
  const t=el?.tags;if(!t||!['node','way','relation'].includes(el.type)||!Number.isSafeInteger(el.id)||el.id<=0)continue;
  const cat=category(t,keys);if(!cat){excluded++;continue;}
  const name=clean(t.name||t['name:en']||t.brand||t.operator);
  if(!name){unnamed++;continue;}
  const y=Number(el.lat??el.center?.lat),x=Number(el.lon??el.center?.lon);
  if(!Number.isFinite(y)||!Number.isFinite(x)||Math.abs(y)>90||Math.abs(x)>180){excluded++;continue;}
  if(Number.isFinite(lat)&&Number.isFinite(lon)&&Number.isFinite(km)&&distance(lat,lon,y,x)>km+0.15){excluded++;continue;}
  const id=el.type+'/'+el.id;if(seen.has(id)){duplicates++;continue;}seen.add(id);
  const phone=phones(t['contact:phone']||t.phone), email=emails(t['contact:email']||t.email),website=url(t['contact:website']||t.website);
  const speciality=clean(t['healthcare:speciality']||t['healthcare:specialty']||t.speciality||'').replace(/;/g,', ');
  const candidate={name,category:cat,speciality,address:address(t),phone,email,website,area:clean(area),lat:y,lon:x,source:source==='Demo'?'Fictional sample':'https://www.openstreetmap.org/'+id,sourceDate:clean(data.osm3s?.timestamp_osm_base||''),observedAt,quality:source==='Demo'?'Fictional sample':'Source-listed; not independently verified',attribution:source==='Demo'?'Fictional':'© OpenStreetMap contributors — ODbL 1.0 — https://www.openstreetmap.org/copyright',id};
  const same=rows.find(q=>q.name.toLocaleLowerCase()===name.toLocaleLowerCase()&&q.category===cat&&distance(y,x,q.lat,q.lon)<0.05);
  if(same){duplicates++; for(const field of ['phone','email','address','website','speciality'])if(!same[field])same[field]=candidate[field];if(source!=='Demo')same.source+=' ; '+candidate.source;continue;}
  rows.push(candidate);
 }
 return {rows:rows.slice(0,MAX_RESULTS),unnamed,duplicates,excluded,capped:data.elements.length>MAX_RESULTS||rows.length>MAX_RESULTS};
}
export const columns=[['Name','name'],['Category','category'],['Specialty / profession','speciality'],['Public business phone','phone'],['Public business email','email'],['Website','website'],['Address (as listed)','address'],['Search area','area'],['Latitude','lat'],['Longitude','lon'],['Source record','source'],['Source data timestamp','sourceDate'],['Retrieved at','observedAt'],['Verification status','quality'],['Data attribution / license','attribution']];
export function csv(rows){const esc=v=>{let s=String(v??'');if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return '\ufeff'+[columns.map(c=>esc(c[0])).join(','),...rows.map(r=>columns.map(c=>esc(r[c[1]])).join(','))].join('\r\n');}
const enc=new TextEncoder();const u8=x=>enc.encode(x);
const xml=x=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const col=i=>{let s='';do{s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26)-1;}while(i>=0);return s};
const head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
function sheet(matrix,auto=true){
 const rows=matrix.map((line,r)=>'<row r="'+(r+1)+'">'+line.map((v,c)=>'<c r="'+col(c)+(r+1)+'" t="inlineStr"'+(r===0?' s="1"':'')+'><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('');
 const width=auto?[32,26,28,27,32,40,42,25,14,14,55,26,26,36,72]:[36,96];
 return head+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+width.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows+'</sheetData>'+(auto?'<autoFilter ref="A1:'+col(matrix[0].length-1)+matrix.length+'"/>':'')+'</worksheet>';
}
let table;function crc32(data){if(!table){table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});}let x=0xffffffff;for(const b of data)x=table[(x^b)&255]^(x>>>8);return (x^0xffffffff)>>>0}
function zip(files){const local=[],central=[];let offset=0,cs=0;for(const [name,content] of Object.entries(files)){const fn=u8(name),d=u8(content),crc=crc32(d);const lh=new Uint8Array(30),l=new DataView(lh.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint32(14,crc,true);l.setUint32(18,d.length,true);l.setUint32(22,d.length,true);l.setUint16(26,fn.length,true);local.push(lh,fn,d);const ch=new Uint8Array(46),c=new DataView(ch.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,fn.length,true);c.setUint32(42,offset,true);central.push(ch,fn);offset+=lh.length+fn.length+d.length;cs+=ch.length+fn.length;}const e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,cs,true);v.setUint32(16,offset,true);return new Blob([...local,...central,e],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
export function xlsx(rows,meta={}){
 const matrix=[columns.map(c=>c[0]),...rows.map(r=>columns.map(c=>r[c[1]]??''))];
 const notes=[['Field','Value'],['Product','Map2List public beta'],['Search',meta.area||''],['Data mode',meta.mode||'Source-listed'],['OpenStreetMap data','© OpenStreetMap contributors — https://www.openstreetmap.org/copyright — ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/'],['Area centroids','GeoNames — https://www.geonames.org/ — CC BY 4.0; filtered and rounded'],['Source provider','Private.coffee Overpass — https://overpass.private.coffee/'],['Limitations','Incomplete coverage; contacts are source-listed and may be stale. Missing values remain blank. This is not a verified lead database.'],['Use','Business contact research only; respect consent and applicable outreach rules. No personal/home data, patient data or automated outreach.'],['Results capped',String(!!meta.capped)],['Generated',new Date().toISOString()]];
 const ns='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pns='http://schemas.openxmlformats.org/package/2006/relationships';
 return zip({
 '[Content_Types].xml':head+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
 '_rels/.rels':head+'<Relationships xmlns="'+pns+'"><Relationship Id="rId1" Type="'+ns+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':head+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="'+ns+'"><sheets><sheet name="Businesses" sheetId="1" r:id="rId1"/><sheet name="Sources and notes" sheetId="2" r:id="rId2"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':head+'<Relationships xmlns="'+pns+'"><Relationship Id="rId1" Type="'+ns+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+ns+'/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="'+ns+'/styles" Target="styles.xml"/></Relationships>',
 'xl/styles.xml':head+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF12675E"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
 'xl/worksheets/sheet1.xml':sheet(matrix),
 'xl/worksheets/sheet2.xml':sheet(notes,false)
 });
}
