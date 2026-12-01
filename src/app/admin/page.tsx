import {redirect} from "next/navigation";import {getSession} from "@/lib/auth";import AdminPanel from "@/components/AdminPanel";
export const dynamic="force-dynamic";
export default async function Admin(){if(!(await getSession()))redirect("/admin/login");return <AdminPanel/>;}
