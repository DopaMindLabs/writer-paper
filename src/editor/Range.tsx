type Props = {name:string; value:number; set:(n:number)=>void; min?:number; max?:number; step?:number; unit?:string; disabled?:boolean};
export function Range({name,value,set,min=0,max=100,step=1,unit='',disabled}:Props) {
  return <label className="range-field">
    <span>{name}</span>
    <input type="range" min={min} max={max} step={step} disabled={disabled} aria-label={name}
      value={value} onChange={e => set(e.currentTarget.valueAsNumber)}/>
    <span aria-hidden="true">{+value.toFixed(2)}{unit}</span>
  </label>;
}
