'use client'
import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { Clock3 } from 'lucide-react'

const fetcher = (url: string) => fetch(url, {cache:'no-store'}).then(r=>r.json())
export function Countdown({compact=false}:{compact?:boolean}) {
  const {data} = useSWR<{date:string|null; open:boolean}>('/api/countdown',fetcher,{refreshInterval:30000,revalidateOnFocus:true})
  const [now,setNow] = useState<number|null>(null)
  useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[])
  if (!data?.date || !data.open || now===null) return compact ? null : <p className="countdown-pending"><Clock3 size={15}/> Próxima apertura por anunciar</p>
  const diff=Math.max(0,new Date(data.date).getTime()-now)
  if (!Number.isFinite(diff)||diff===0) return compact ? null : <p className="countdown-pending"><Clock3 size={15}/> Fecha de apertura finalizada</p>
  const values=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60]
  return <div className={`countdown ${compact?'compact':''}`}><div className="countdown-heading"><Clock3 size={14}/><span>PRÓXIMA APERTURA EN</span></div><div className="countdown-digits">{values.map((value,i)=><div key={i}><strong>{String(value).padStart(2,'0')}</strong><span>{['DÍAS','HORAS','MIN','SEG'][i]}</span></div>)}</div></div>
}
