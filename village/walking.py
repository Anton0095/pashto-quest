"""Walk to a clear waypoint in the default north-facing view."""


def walk(page, x, z):
    page.evaluate(
        """([x,z])=>{
  const send=(type,k)=>window.dispatchEvent(new KeyboardEvent(type,{code:"Key"+k}))
  let current=new Set();window.moving=true
  function step(){
   const [a,b]=document.querySelector("canvas").dataset.position.split(",").map(Number)
   let keys=new Set()
   if(Math.abs(a-x)>.16)keys.add(x<a?"A":"D")
   if(Math.abs(b-z)>.16)keys.add(z<b?"W":"S")
   for(const k of current)if(!keys.has(k))send("keyup",k)
   for(const k of keys)if(!current.has(k))send("keydown",k)
   current=keys
   if(keys.size)requestAnimationFrame(step);else window.moving=false
  }step()}""",
        [x, z],
    )
    page.wait_for_function("!window.moving")
