import {NextResponse} from "next/server";import {db} from "@/lib/db";import {getSession} from "@/lib/auth";
export async function GET(){return NextResponse.json(await db.skill.findMany({orderBy:[{sortOrder:"asc"},{name:"asc"}]}));}
export async function POST(req:Request){
	if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});
	const d=await req.json();
	if(Array.isArray(d.skills)){
		if(d.skills.length===0||d.skills.length>50)return NextResponse.json({error:"Pilih antara 1 sampai 50 keahlian."},{status:400});
		const items:Array<{name:string;category:string;iconSlug:string;proficiency:number}>=d.skills.map((item:{name?:unknown;category?:unknown;iconSlug?:unknown;proficiency?:unknown})=>({
			name:typeof item.name==="string"?item.name.trim():"",
			category:typeof item.category==="string"?item.category.trim():"",
			iconSlug:typeof item.iconSlug==="string"?item.iconSlug.trim():"",
			proficiency:Number(item.proficiency)||80,
		}));
		if(items.some((item)=>!item.name||!item.category||!item.iconSlug))return NextResponse.json({error:"Nama, kategori, dan icon wajib diisi."},{status:400});
		const normalizedNames=items.map((item)=>item.name.toLowerCase());
		if(new Set(normalizedNames).size!==normalizedNames.length)return NextResponse.json({error:"Daftar pilihan berisi keahlian yang sama lebih dari sekali."},{status:400});
		const existing=await db.skill.findMany({where:{name:{in:items.map((item)=>item.name)}},select:{name:true}});
		if(existing.length)return NextResponse.json({error:`Keahlian sudah ada: ${existing.map((item)=>item.name).join(", ")}`},{status:409});
		const created=await db.$transaction(items.map((item)=>db.skill.create({data:item})));
		return NextResponse.json(created);
	}
	if(!d.name||!d.category||!d.iconSlug)return NextResponse.json({error:"Nama, kategori, dan icon wajib diisi."},{status:400});
	const skill=await db.skill.create({data:{name:d.name,category:d.category,iconSlug:d.iconSlug,proficiency:Number(d.proficiency)||80}});
	return NextResponse.json(skill);
}
export async function PATCH(req:Request){if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});const d=await req.json();const skill=await db.skill.update({where:{id:d.id},data:{name:d.name,category:d.category,iconSlug:d.iconSlug,proficiency:Number(d.proficiency)||80}});return NextResponse.json(skill);}
export async function DELETE(req:Request){if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await req.json();await db.skill.delete({where:{id}});return NextResponse.json({ok:true});}
