type Props<T extends string> = {name:string; items:readonly T[]; value:string | readonly string[]; set:(item:T)=>void};
export function Choices<T extends string>({name,items,value,set}:Props<T>) {
  return <div className="choices" role="group" aria-label={name}>
    {items.map(item => <button key={item} type="button" onClick={() => set(item)}
      aria-pressed={typeof value==='string' ? value===item : value.includes(item)}>{item}</button>)}
  </div>;
}
