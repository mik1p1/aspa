export function Estado({ titulo, texto, img, accion }: { titulo: string; texto?: string; img?: string; accion?: { texto: string; href?: string; onClick?: () => void } }) {
  return (
    <div className="wrap estado">
      {img && <div className="estado-img stage"><img src={img} alt="" width="160" height="160" /></div>}
      <h1>{titulo}</h1>
      {texto && <p>{texto}</p>}
      {accion && (accion.href
        ? <a className="btn btn-primary" href={accion.href}>{accion.texto}</a>
        : <button className="btn btn-primary" onClick={accion.onClick}>{accion.texto}</button>)}
    </div>
  );
}
