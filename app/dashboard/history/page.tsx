"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowDownToLine, ArrowUpFromLine, Bitcoin, Clock, CheckCircle2, XCircle, AlertCircle, Search, SlidersHorizontal, X, ArrowLeft } from "lucide-react"
import { transactionApi } from "@/lib/api-client"
import type { Transaction } from "@/lib/types"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const ST:Record<string,any>={pending:{icon:Clock,color:"#e67e22",bg:"rgba(230,126,34,0.10)",label:"En attente"},accept:{icon:CheckCircle2,color:"#27ae60",bg:"rgba(39,174,96,0.10)",label:"Accepté"},init_payment:{icon:Clock,color:"#e67e22",bg:"rgba(230,126,34,0.10)",label:"En attente"},error:{icon:XCircle,color:"#c0392b",bg:"rgba(192,57,43,0.10)",label:"Erreur"},reject:{icon:XCircle,color:"#c0392b",bg:"rgba(192,57,43,0.10)",label:"Rejeté"},timeout:{icon:AlertCircle,color:"#7f8c8d",bg:"rgba(127,140,141,0.10)",label:"Expiré"},cancel:{icon:XCircle,color:"#7f8c8d",bg:"rgba(127,140,141,0.10)",label:"Annulé"},annuler:{icon:XCircle,color:"#7f8c8d",bg:"rgba(127,140,141,0.10)",label:"Annulé"}}
const gs=(s:string)=>ST[s]||ST.timeout

export default function HistoryPage() {
  const router=useRouter()
  const [txs,setTxs]=useState<Transaction[]>([]);const [loading,setLoading]=useState(true)
  const [search,setSearch]=useState("");const [type,setType]=useState("all");const [status,setStatus]=useState("all")
  const [showF,setShowF]=useState(false);const [page,setPage]=useState(1);const [total,setTotal]=useState(0)
  const PAGE=20
  const fetchTxs=async(p=1,reset=false)=>{try{setLoading(true);const params:any={page:p,page_size:PAGE};if(type!=="all")params.type_trans=type;if(status!=="all")params.status=status;const d=await transactionApi.getHistory(params);if(reset||p===1)setTxs(d.results);else setTxs(prev=>[...prev,...d.results]);setTotal(d.count)}catch{}finally{setLoading(false)}}
  useEffect(()=>{setPage(1);fetchTxs(1,true)},[type,status])

  const q=search.toLowerCase()
  const list=search?txs.filter(tx=>tx.reference?.toLowerCase().includes(q)||tx.amount?.toString().includes(q)||(tx as any).app_name?.toLowerCase().includes(q)):txs

  return (
    <div className="animate-float-up" style={{paddingBottom:"1.5rem"}}>
      <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"1rem",paddingTop:"1rem"}}>
        <button onClick={()=>router.back()} style={{height:"38px",width:"38px",borderRadius:"10px",border:"1px solid var(--border)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}><ArrowLeft style={{width:"16px",height:"16px",color:"var(--muted-foreground)"}}/></button>
        <div style={{flex:1}}>
          <h1 style={{fontSize:"1.15rem",fontWeight:800,letterSpacing:"-0.025em"}}>Historique</h1>
          <p style={{fontSize:"0.72rem",color:"var(--muted-foreground)",marginTop:"1px"}}>{total} transaction{total!==1?"s":""}</p>
        </div>
        <button onClick={()=>setShowF(!showF)} style={{height:"36px",width:"36px",borderRadius:"8px",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",border:`1.5px solid ${showF?"var(--accent)":"var(--border)"}`,background:showF?"rgba(201,168,76,0.08)":"var(--card)",cursor:"pointer"}}>
          <SlidersHorizontal style={{width:"15px",height:"15px",color:showF?"var(--accent)":"var(--muted-foreground)"}}/>
          {(type!=="all"||status!=="all")&&<span style={{position:"absolute",top:"-4px",right:"-4px",height:"10px",width:"10px",borderRadius:"9999px",background:"var(--accent)"}}/>}
        </button>
      </div>

      <div style={{position:"relative",marginBottom:"1rem"}}>
        <Search style={{position:"absolute",left:"11px",top:"50%",transform:"translateY(-50%)",width:"15px",height:"15px",color:"var(--muted-foreground)",opacity:0.5,pointerEvents:"none"}}/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une transaction..." style={{width:"100%",height:"40px",borderRadius:"8px",paddingLeft:"34px",paddingRight:"34px",border:"1.5px solid var(--border)",background:"var(--input)",color:"var(--foreground)",fontSize:"0.875rem",outline:"none"}} onFocus={e=>{e.currentTarget.style.borderColor="var(--accent)"}} onBlur={e=>{e.currentTarget.style.borderColor="var(--border)"}}/>
        {search&&<button onClick={()=>setSearch("")} style={{position:"absolute",right:"10px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer"}}><X style={{width:"14px",height:"14px",color:"var(--muted-foreground)"}}/></button>}
      </div>

      {showF&&<div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"12px",padding:"1rem",marginBottom:"1rem",display:"flex",flexDirection:"column",gap:"10px"}}>
        <div>
          <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)",marginBottom:"8px"}}>Type</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
            {[{v:"all",l:"Tout"},{v:"deposit",l:"Dépôt"},{v:"withdrawal",l:"Retrait"},{v:"buy",l:"Achat"},{v:"sale",l:"Vente"}].map(o=>(
              <button key={o.v} onClick={()=>setType(o.v)} style={{padding:"5px 12px",borderRadius:"9999px",fontSize:"0.75rem",fontWeight:700,cursor:"pointer",background:type===o.v?"var(--foreground)":"var(--muted)",color:type===o.v?"var(--background)":"var(--muted-foreground)",border:"none"}}>{o.l}</button>
            ))}
          </div>
        </div>
        <div style={{height:"1px",background:"var(--border)"}}/>
        <div>
          <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)",marginBottom:"8px"}}>Statut</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px"}}>
            {[{v:"all",l:"Tous"},{v:"accept",l:"Accepté"},{v:"pending",l:"En attente"},{v:"error",l:"Erreur"},{v:"reject",l:"Rejeté"}].map(o=>(
              <button key={o.v} onClick={()=>setStatus(o.v)} style={{padding:"5px 12px",borderRadius:"9999px",fontSize:"0.75rem",fontWeight:700,cursor:"pointer",background:status===o.v?"var(--accent)":"var(--muted)",color:status===o.v?"#0d0d0d":"var(--muted-foreground)",border:"none"}}>{o.l}</button>
            ))}
          </div>
        </div>
      </div>}

      {loading&&txs.length===0?(
        <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"14px",overflow:"hidden"}}>
          {[0,1,2,3,4].map(i=><div key={i} className="flex items-center gap-3 p-4" style={{borderTop:i>0?"1px solid var(--border)":"none"}}><div className="skeleton" style={{height:"40px",width:"40px",borderRadius:"10px",flexShrink:0}}/><div style={{flex:1}}><div className="skeleton" style={{height:"12px",width:"55%",borderRadius:"6px",marginBottom:"6px"}}/><div className="skeleton" style={{height:"10px",width:"35%",borderRadius:"6px"}}/></div><div className="skeleton" style={{height:"14px",width:"60px",borderRadius:"6px"}}/></div>)}
        </div>
      ):list.length===0?(
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"12px",padding:"4rem 1rem",textAlign:"center"}}>
          <div style={{height:"52px",width:"52px",borderRadius:"14px",display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(201,168,76,0.08)",border:"1px solid rgba(201,168,76,0.18)"}}><ArrowDownToLine style={{width:"22px",height:"22px",color:"var(--accent)"}}/></div>
          <p style={{fontSize:"0.875rem",fontWeight:700}}>Aucune transaction</p>
          {(search||type!=="all"||status!=="all")&&<button onClick={()=>{setSearch("");setType("all");setStatus("all")}} style={{fontSize:"0.78rem",fontWeight:700,color:"var(--accent)",background:"none",border:"none",cursor:"pointer"}}>Effacer les filtres</button>}
        </div>
      ):(
        <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"14px",overflow:"hidden"}}>
          {list.map((tx,i)=>{
            const st=gs(tx.status);const SI=st.icon
            const txType=tx.type_trans as string;const isDep=txType==="deposit";const isBuy=txType==="buy";const isSale=txType==="sale"
            const lbl=isBuy?"Achat Crypto":isSale?"Vente Crypto":isDep?"Dépôt":"Retrait"
            const icBg=isDep?"rgba(39,174,96,0.10)":"rgba(230,126,34,0.10)";const icC=isDep?"#27ae60":"#e67e22";const amtC=isDep||isSale?"#27ae60":"#e67e22"
            return (
              <button key={tx.reference||i} onClick={()=>{sessionStorage.setItem("cached_transaction",JSON.stringify(tx));router.push(`/dashboard/history/detail?id=${tx.reference}`)}} className="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all" style={{borderTop:i>0?"1px solid var(--border)":"none"}} onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.background="var(--muted)"} onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.background="transparent"}>
                <div style={{height:"40px",width:"40px",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:icBg}}>
                  {isBuy||isSale?<Bitcoin style={{width:"16px",height:"16px",color:icC}}/>:isDep?<ArrowDownToLine style={{width:"16px",height:"16px",color:icC}}/>:<ArrowUpFromLine style={{width:"16px",height:"16px",color:icC}}/>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:"0.8rem",fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{lbl}</p>
                  <p style={{fontSize:"0.7rem",marginTop:"2px",color:"var(--muted-foreground)"}}>{(tx as any).app_name||""} · {tx.created_at?format(new Date(tx.created_at),"dd MMM",{locale:fr}):""}</p>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"4px",flexShrink:0}}>
                  <p style={{fontSize:"0.8rem",fontWeight:800,color:amtC}}>{isDep||isSale?"+":"−"}{tx.amount?.toLocaleString()} <span style={{fontSize:"0.65rem",opacity:0.6}}>FCFA</span></p>
                  <span style={{display:"inline-flex",alignItems:"center",gap:"3px",padding:"2px 7px",borderRadius:"9999px",fontSize:"0.65rem",fontWeight:700,background:st.bg,color:st.color}}><SI style={{width:"10px",height:"10px"}}/>{st.label}</span>
                </div>
              </button>
            )
          })}
        </div>
      )}
      {txs.length<total&&!loading&&<button onClick={()=>{const np=page+1;setPage(np);fetchTxs(np)}} style={{width:"100%",marginTop:"12px",height:"44px",borderRadius:"10px",fontSize:"0.875rem",fontWeight:700,cursor:"pointer",border:"1.5px solid var(--border)",background:"var(--card)",color:"var(--foreground)"}}>Charger plus</button>}
    </div>
  )
}
