import {useEffect, useLayoutEffect, useRef} from 'react';
import {BraceletArtwork, BraceletArtworkDefs} from '../components/bracelets/BraceletArtwork';
import './bracelets.css';

export const BRACELET_LAYOUT = {
  count: 13,
  sheetWidthMm: 215.9,
  sheetHeightMm: 279.4,
  marginMm: 5,
  stripHeightMm: 20,
  remainingMm: 9.4,
} as const;

const printMetadata = [
  ['Hoja carta', '21,59 × 27,94 cm'],
  ['Área útil', '205,9 × 269,4 mm'],
  ['Cada tira', '20,59 × 2 cm'],
  ['Márgenes', '5 mm'],
  ['Alto ocupado', '260 mm'],
  ['Sobrante interior', '9,4 mm'],
] as const;

function PrintSummary() {
  return (
    <aside className="summary screen-only" aria-label="Cálculo y ajustes de impresión">
      <h2>Carta vertical</h2>
      <p className="count">{BRACELET_LAYOUT.count}<span>brazaletes por hoja en esta distribución</span></p>
      <dl>
        {printMetadata.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <p className="formula">Cálculo: ⌊(279,4 − 10) ÷ 20⌋ = 13. El sobrante queda debajo de las tiras, dentro de los márgenes.</p>
      <p className="scope"><strong>La orientación cambia el largo disponible:</strong> 20,59 cm por tira en esta hoja. En horizontal caben 10 tiras, con otro largo.</p>
      <p className="print-note">Comparamos filas de ancho completo; estas cantidades no son un máximo para un largo fijo especificado ni un cálculo de acomodo girado o mixto.</p>
      <button type="button" id="print-sheet" onClick={() => window.print()}>Imprimir hoja vertical</button>
      <p className="print-note">Selecciona papel Carta, orientación vertical, escala <strong>100 % / tamaño real</strong>, márgenes del diálogo en <strong>ninguno</strong> y sin encabezados ni pies de página. No uses “ajustar a página”. Activa gráficos de fondo.</p>
      <p className="print-note">La vista previa se reduce para caber en pantalla; la impresión mantiene sus medidas en mm. Verifica con regla los 2 cm de alto antes de imprimir el lote. El cierre y el ajuste a la muñeca no están incluidos.</p>
    </aside>
  );
}

function BraceletDetail() {
  return (
    <details className="detail screen-only">
      <summary>Ver el brazalete en detalle · ampliar</summary>
      <p>Birrete, diploma con lazo, destellos plateados y notas musicales. Desliza para recorrer la tira ampliada. La letra se adapta a las fuentes de tu equipo; no es la tipografía original.</p>
      <div className="detail-viewport" tabIndex={0} role="region" aria-label="Detalle ampliado del brazalete; desplázate horizontalmente">
        <BraceletArtwork className="detail-art" />
      </div>
    </details>
  );
}

export function LetterSheet() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    if (!viewport || !frame || !sheet) return;

    const width = BRACELET_LAYOUT.sheetWidthMm * 96 / 25.4;
    const height = BRACELET_LAYOUT.sheetHeightMm * 96 / 25.4;
    const fitPreview = () => {
      const scale = Math.min(1, viewport.clientWidth / width);
      sheet.style.transform = `scale(${scale})`;
      frame.style.width = `${width * scale}px`;
      frame.style.height = `${height * scale}px`;
    };

    fitPreview();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(fitPreview);
      observer.observe(viewport);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', fitPreview);
    return () => window.removeEventListener('resize', fitPreview);
  }, []);

  return (
    <div ref={viewportRef} className="sheet-viewport" tabIndex={0} role="region" aria-label="Hoja de 13 brazaletes; vista previa escalada">
      <div ref={frameRef} className="sheet-frame">
        <div ref={sheetRef} className="sheet" aria-label="Papel de 215,9 por 279,4 milímetros con margen de 5 milímetros">
          <ol className="strips" aria-label="13 tiras de 20 milímetros de alto">
            {Array.from({length: BRACELET_LAYOUT.count}, (_, index) => (
              <li className="strip" key={index} aria-label={`Brazalete ${index + 1}: Graduación de Miliángel Oñate. Invitado y Canción, campos en blanco.`}>
                <BraceletArtwork className="strip-art" decorative />
              </li>
            ))}
          </ol>
          <div className="remaining"><span className="screen-only">Sobrante interior: 9,4 mm · no es otro brazalete</span></div>
        </div>
      </div>
    </div>
  );
}

export default function BraceletsPage() {
  useEffect(() => {
    const originalTitle = document.title;
    const alreadyPrintPage = document.documentElement.classList.contains('bracelets-print');
    document.title = 'Brazaletes · Carta vertical · 13 tiras';
    document.documentElement.classList.add('bracelets-print');
    return () => {
      document.title = originalTitle;
      if (!alreadyPrintPage) document.documentElement.classList.remove('bracelets-print');
    };
  }, []);

  return (
    <main className="bracelets-page" lang="es">
      <BraceletArtworkDefs />
      <header className="screen-only">
        <p className="eyebrow">MILIÁNGEL OÑATE · GUÍA DE IMPRESIÓN · VERTICAL</p>
        <h1>Una hoja carta.<br />13 brazaletes de 2 cm de alto.</h1>
        <p className="intro">Tu diseño en morado y plata: birrete, diploma con lazo, nombre caligráfico y detalles musicales. Tiras de ancho completo con campos en blanco para Invitado y Canción.</p>
        <p className="notice">Recreación vectorial basada en tu imagen; no es el archivo original</p>
      </header>
      <div className="layout">
        <PrintSummary />
        <figure className="preview" aria-label="Vista previa de hoja carta vertical">
          <div className="preview-heading screen-only"><span>21,59 × 27,94 cm · Carta vertical</span><span>Largo útil de cada tira: 20,59 cm</span></div>
          <BraceletDetail />
          <LetterSheet />
          <figcaption className="screen-only">Las líneas discontinuas separan los cortes, no añaden espacio. Campos en blanco para escribir Invitado y Canción. El sobrante no incluye los 5 mm de margen inferior.</figcaption>
        </figure>
      </div>
      <footer className="screen-only">Morado y plata · Ilustración vectorial sin recursos externos · Espaciado y campos adaptados al largo de cada orientación, sin aplastar los motivos · Impresión sujeta a tu impresora.</footer>
    </main>
  );
}
