export function Estado({ titulo, texto, img, accion }: { titulo: string; texto?: string; img?: string; accion?: { texto: string; href?: string; onClick?: () => void } }) {
  return (
    <div className="wrap estado">
      {img && <img decoding="async" loading="lazy" src={img} alt="" width="132" height="132" />}
      <h1>{titulo}</h1>
      {texto && <p>{texto}</p>}
      {accion && (accion.href
        ? <a className="btn btn-fill" href={accion.href}>{accion.texto}</a>
        : <button className="btn btn-fill" onClick={accion.onClick}>{accion.texto}</button>)}
    </div>
  );
}
