import {NextResponse} from "next/server";import {db} from "@/lib/db";import {getSession} from "@/lib/auth";
import { sanitizeProjectDescription } from "@/lib/project-description";
export async function GET(){return NextResponse.json(await db.project.findMany({include:{images:true},orderBy:[{featured:"desc"},{sortOrder:"asc"},{createdAt:"desc"}]}));}
export async function POST(req:Request){if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});const d=await req.json();if(!d.title||!d.slug||!d.summary)return NextResponse.json({error:"Judul, slug, dan ringkasan wajib diisi."},{status:400});const project=await db.project.create({data:{title:d.title,slug:d.slug,summary:d.summary,description:sanitizeProjectDescription(typeof d.description==="string"?d.description:""),role:d.role||null,technologies:d.technologies||[],coverUrl:d.coverUrl||null,liveUrl:d.liveUrl||null,repoUrl:d.repoUrl||null,featured:!!d.featured,images:{create:(d.images||[]).map((x:any,i:number)=>({url:x.url,publicId:x.publicId,caption:x.caption||null,sortOrder:i}))}},include:{images:true}});return NextResponse.json(project);}
export async function PATCH(req:Request){
  if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});
  const d=await req.json();
  const project=await db.$transaction(async(transaction)=>{
    await transaction.projectImage.deleteMany({where:{projectId:d.id}});
    return transaction.project.update({
      where:{id:d.id},
      data:{
        title:d.title,
        slug:d.slug,
        summary:d.summary,
        description:sanitizeProjectDescription(typeof d.description==="string"?d.description:""),
        role:d.role||null,
        technologies:d.technologies||[],
        coverUrl:d.coverUrl||null,
        liveUrl:d.liveUrl||null,
        repoUrl:d.repoUrl||null,
        featured:!!d.featured,
        images:{create:(d.images||[]).map((x:any,i:number)=>({url:x.url,publicId:x.publicId,caption:x.caption||null,sortOrder:i}))}
      },
      include:{images:true}
    });
  });
  return NextResponse.json(project);
}
export async function DELETE(req:Request){if(!(await getSession()))return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await req.json();await db.project.delete({where:{id}});return NextResponse.json({ok:true});}
