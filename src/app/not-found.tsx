import Link from "next/link";
import { Figure } from "@/components/art/Figure";
export default function NotFound(){return <main className="brick-error"><Figure pose="think" bubble="?" size={120}/><h1>这一页还没有拼好</h1><p>回到林间小屋，继续拼搭。</p><Link className="btn primary" href="/">返回小屋</Link></main>;}
