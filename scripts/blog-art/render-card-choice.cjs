// Exact comparison graphic for the article's hypothetical $24,000 annual budget.
const sharp = require('sharp');
const text = (x,y,s,size=28,color='#102d51',weight=500) => `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}">${s}</text>`;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="${c}"/>`;
let b=box(0,0,1672,941,'#e4efff')+text(65,90,'ClearFin',38,'#0875e1',800)+text(65,190,'Which card should I use?',67,'#102d51',800)+text(65,250,'Compare the rewards you keep after fees.',32);
[['CARD A · NO FEE','$360','$0','$360'],['CARD B · CATEGORY REWARDS','$480','$120','$360']].forEach((a,i)=>{
 const x=65+i*790;b+=box(x,320,750,440,i?'#102d51':'#ffffff');const c=i?'#ffffff':'#102d51';
 b+=text(x+35,380,a[0],27,c,700)+text(x+35,450,'Annual rewards',28,c)+text(x+550,450,a[1],34,c,700)+text(x+35,510,'Annual fee',28,c)+text(x+550,510,a[2],34,c,700)+text(x+35,650,'Net annual value',30,c,700)+text(x+505,660,a[3],58,c,800);
});
b+=text(65,830,'Same $360 result. Different reward rates.',35,'#102d51',700)+text(65,890,'Illustrative cards · $2,000 monthly spending · No interest, caps or welcome offers',25,'#456381');
sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1672" height="941">${b}</svg>`)).webp({quality:90}).toFile('public/images/blog/which-credit-card-should-i-use-canada.webp');
