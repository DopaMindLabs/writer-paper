export function Toggle({name,on,set}:{name:string;on:boolean;set:(value:boolean)=>void}) {
  return <label className="toggle"><input type="checkbox" role="switch" checked={on}
    onChange={event => set(event.currentTarget.checked)}/>{name}</label>;
}
