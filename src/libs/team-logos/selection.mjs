import data from './selection-data.json' with {type:'json'};
const policy=new Map(data.policy.map(p=>[[p.team,p.type,p.surface].join('/'),p]));
const groups=new Map();
for(const a of data.assets){
 const key=[a.team,a.type,a.variant,a.version,a.format].join('/');
 const list=groups.get(key)??[]; list.push(a);groups.set(key,list);
}
for(const arr of groups.values()) arr.sort((a,b)=>a.width-b.width);
export function selectTeamAssetV19(team,type,surface,cssWidth,dpr=1,format='webp',preferSvg=false){
 if(!Number.isFinite(cssWidth)||cssWidth<=0||!Number.isFinite(dpr)||dpr<=0||!Number.isFinite(cssWidth*dpr))throw new Error('Positive finite width/DPR required');
 if(!['png','webp'].includes(format))throw new Error('Unsupported raster format');
 const p=policy.get([team,type,surface].join('/'));if(!p)throw new Error('Unknown team/type/surface; no unreviewed fallback');
 const version=type==='traditional'?'v1.8':'v1.9', targetWidth=Math.ceil(cssWidth*dpr);
 const list=f=>groups.get([team,type,p.variant,version,f].join('/'))??[];
 const choose=f=>{const a=list(f);return a.find(x=>x.width>=targetWidth)??a.at(-1);};
 const png=choose('png');
 const asset=(preferSvg?list('svg')[0]:null)??choose(format)??png;
 if(!asset)throw new Error('Missing approved selection');
 return {asset,fallback:png&&png.src!==asset.src?png:undefined,tile:p.tile,variant:p.variant,targetWidth,densitySufficient:asset.format==='svg'||asset.width>=targetWidth};
}

export function getOriginalTeamAsset(team, type, targetWidth) {
 const assets = groups.get(`${team}/${type}/original/v1.9/webp`);
 return assets?.find(({ width }) => width >= targetWidth) ?? assets?.at(-1);
}

export function getOriginalMinimalTeamAsset(team) {
 const asset = getOriginalTeamAsset(team, "minimal", 256);
 if (!asset) throw new Error(`Missing original minimal logo for ${team}`);

 const { src, width, height } = asset;
 return { src, width, height };
}
