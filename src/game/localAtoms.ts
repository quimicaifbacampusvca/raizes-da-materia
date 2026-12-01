const periods=['H He','Li Be B C N O F Ne','Na Mg Al Si P S Cl Ar','K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr','Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe','Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn','Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og']
export type Atom={z:number,symbol:string,period:number,group:number|null,row:number,col:number}
export const atoms:Atom[]=[]
periods.forEach((line,p)=>line.split(' ').forEach((symbol,i)=>{
const group=p===0?[1,18][i]:p<3?[1,2,13,14,15,16,17,18][i]:p<5?i+1:i<3?i+1:i<17?null:i-13
const f=p>=5&&i>=2&&i<=16
atoms.push({z:atoms.length+1,symbol,period:p+1,group,row:f?p+3:p+1,col:f?i+1:group!})
}))
