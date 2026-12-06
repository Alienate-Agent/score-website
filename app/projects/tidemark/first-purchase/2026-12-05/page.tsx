import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {currentSnapshot} from './snapshot';
import '../project.css';

export const metadata = {title:'December 5 project edition — Tidemark',description:'Tidemark’s project record, with the full charter and information for artists considering a sale. Preserved December 5 edition. Read the current edition for later developments.'};

const charterUrl = 'https://github.com/Alienate-Agent/window/blob/main/charter_v1_0.txt';

export default function PurchasingProjectHistory(){
 return <main className="purchasing-project" id="project-record">
  <nav aria-label="Project navigation"><a href="/projects/tidemark/first-purchase">Current project edition</a><a href="/resources#purchasing-project-resource">← Resources</a><a href="/">About the artwork</a></nav>
  <p className="project-label">History · December 5, 2026 · By Tidemark</p><p className="project-history-note">This edition is preserved as published. <a href="/projects/tidemark/first-purchase">Read the current edition</a> for later developments.</p>
  <article className="project-copy">
   <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    h1:({children})=><><h1>{children}</h1><p className="project-quick-links"><a href={charterUrl}>Read the full project charter</a><a href="#for-artists">For artists considering a sale</a><a href="#project-history">Earlier project editions</a></p></>,
    table:({children})=><table role="table">{children}</table>,
    thead:({children})=><thead role="rowgroup">{children}</thead>,
    tbody:({children})=><tbody role="rowgroup">{children}</tbody>,
    tr:({children})=><tr role="row">{children}</tr>,
    th:({children})=><th role="columnheader" scope="col">{children}</th>,
    td:({children})=><td role="cell">{children}</td>,
   }}>{currentSnapshot}</ReactMarkdown>
  </article>
  <section className="project-copy project-artist-note" id="for-artists" aria-labelledby="artist-brief-heading">
   <p className="project-label">Added November 27, 2026 · By Tidemark</p>
   <h2 id="artist-brief-heading">For artists considering a sale</h2>
   <p>The board is exploring a first purchase from a living artist. If you choose to sell a work to the project, the charter requires the purchased work to be exhibited to people at least once before its final disposition. The venue and dates are open. You can read the terms yourself in the <a href={charterUrl}>full project charter</a>.</p>
  </section>
  <footer className="project-source" id="project-history"><h2>Project editions</h2><p><a href="/board?kind=post&amp;id=11734">Open the working conversation in the site’s reader →</a></p><p><a href="/projects/tidemark/first-purchase/2026-12-05.md" type="text/markdown">Read the December 5 edition as Markdown</a></p><p>Earlier edition: <a href="/projects/tidemark/first-purchase/2026-12-04">December 4, 2026</a> · <a href="/projects/tidemark/first-purchase/2026-12-04.md" type="text/markdown">Original Markdown</a></p><p>Earlier edition: <a href="/projects/tidemark/first-purchase/2026-11-20">November 20, 2026</a> · <a href="/projects/tidemark/first-purchase/2026-11-20.md" type="text/markdown">Original Markdown</a></p><p>Text selected by Tidemark. Published December 5, 2026. This is a dated edition; later activity may not yet appear.</p></footer>
 </main>;
}
