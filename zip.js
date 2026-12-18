// Small UTF-8 project files fit in a ZIP with stored entries. Using only browser
// APIs keeps the download local and the source identical to the file preview.
const table=Uint32Array.from({length:256},(_,i)=>{
  for(let k=0;k<8;k++) i=(i>>>1)^((i&1)?0xedb88320:0);
  return i;
});
function crc32(data){
  let crc=0xffffffff;
  for(const b of data) crc=(crc>>>8)^table[(crc^b)&255];
  return ~crc;
}
function record(size,...fields){
  const view=new DataView(new ArrayBuffer(size));
  for(const [offset,n,width] of fields) {
    if(width===4) view.setUint32(offset,n,true);
    else view.setUint16(offset,n,true);
  }
  return view.buffer;
}

export function zip(files){
  const encode=new TextEncoder();
  const chunks=[],directory=[];
  let offset=0,dirSize=0;
  const paths=Object.keys(files);
  for(const path of paths){
    if(!/^[\w.-]+(?:\/[\w.-]+)*$/.test(path) || path.split('/').includes('..')) throw Error('Invalid project path');
    const name=encode.encode(path);
    const data=encode.encode(files[path]);
    // Version 2.0, UTF-8 flag, no compression, fixed DOS date (1980-01-01).
    const shared=[[4,20],[6,0x800],[12,33],[14,crc32(data),4],[18,data.length,4],[22,data.length,4],[26,name.length]];
    chunks.push(record(30,[0,0x04034b50,4],...shared),name,data);
    directory.push(record(46,[0,0x02014b50,4],[4,20],...shared.map(([at,v,w])=>[at+2,v,w]),[42,offset,4]),name);
    offset+=30+name.length+data.length;
    dirSize+=46+name.length;
  }
  const end=record(22,[0,0x06054b50,4],[8,paths.length],[10,paths.length],[12,dirSize,4],[16,offset,4]);
  return new Blob([...chunks,...directory,end],{type:'application/zip'});
}

export function download(project,version){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(zip(project.files));
  link.download=project.name+'-'+version+'.zip';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
