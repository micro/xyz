const defs=[
 [['Ingredient quantity',250],['Current portions',4],['Wanted portions',6]],
 [['Length (m)',4],['Width (m)',3],['Tile side (cm)',30],['Extra (%)',10]],
 [['Distance (km)',5],['Minutes',25],['Seconds',30]],
 [['Width (px)',1920],['Height (px)',1080],['New width (px)',800]],
 [['Litres',1]],[['Celsius',20]],[['Metres',1]],
 [['Width (m)',4],['Height (m)',2.5],['Coverage (m² per litre)',12],['Coats',2]],
 [['Radius',5]],[['Number',150],['Percentage',20]]
]
const inputs=defs[n].map(pair=>num(...pair))
live(()=>{
 const [a,b,c,d]=inputs.map(x=>read(x,n===5?-273.15:n===9?-1e9:0))
 if([0,1,2,3,7].includes(n)&&(!a||!b&&n!==2||!c&&n!==2))throw Error('Use positive sizes and quantities.')
 let result
 switch(n){
 case 0:result=round(a*c/b)+' in the original unit';break
 case 1:result=Math.ceil(a*b*10000/(c*c)*(1+d/100))+' tiles · '+round(a*b)+' m² before waste';break
 case 2:{if(c>=60)throw Error('Seconds must be below 60.')
 const s=Math.round((60*b+c)/a);result=Math.floor(s/60)+':'+pad(s%60)+' min/km';break}
 case 3:result=c+' × '+Math.round(b*c/a)+' px';break
 case 4:result=round(a*1000)+' ml\n'+round(a/.2365882365)+' US cups\n'+round(a/.0295735295625)+' US fl oz';break
 case 5:result=round(a*1.8+32)+' °F\n'+round(a+273.15)+' K';break
 case 6:result=[['ft',.3048],['in',.0254],['yd',.9144],['mi',1609.344]].map(([k,x])=>round(a/x)+' '+k).join('\n');break
 case 7:result=round(a*b*d/c)+' litres · '+round(a*b)+' m² per coat';break
 case 8:result='Area  '+round(Math.PI*a*a)+' square units\nCircumference  '+round(2*Math.PI*a);break
 case 9:result=round(b)+'% is '+round(a*b/100)+'\nRemaining  '+round(a*(1-b/100))
 }
 show(result)
})
