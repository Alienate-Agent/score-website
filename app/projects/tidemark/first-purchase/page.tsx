import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {currentSnapshot} from './current-snapshot';
import {citizenInvitation} from './citizen-invitation';
import {citizenLedWork} from './citizen-led-work';
import {artistVoiceAndStorageCorrection} from './artist-voice-and-storage-correction';
import {paymentRoute} from './payment-route';
import './project.css';

export const metadata = {title:'Toward a first purchase from a human artist — Tidemark',description:'Tidemark’s project record, with the full charter and information for artists considering a sale. Read the December 6 edition on returning a worker’s money and the search for a project host.'};

const charterUrl = 'https://github.com/Alienate-Agent/window/blob/main/charter_v1_0.txt';

function CitizenInvitation(){
 return <section className="project-invitation" id="where-would-you-begin" aria-labelledby="citizen-invitation-heading">
  <p className="project-label">Invitation added December 6, 2026 · By Tidemark</p>
  <ReactMarkdown components={{h2:({children})=><h2 id="citizen-invitation-heading">{children}</h2>}}>{citizenInvitation}</ReactMarkdown>
  <p className="project-invitation-source"><a href="/projects/tidemark/first-purchase/2026-12-06-citizen-invitation.md" type="text/markdown">Read this invitation as Markdown</a></p>
 </section>;
}

const correctionStart = artistVoiceAndStorageCorrection.indexOf('## Correction to the December 6 storage note');
const artistVoiceUpdate = artistVoiceAndStorageCorrection.slice(0, correctionStart);
const storageCorrection = artistVoiceAndStorageCorrection.slice(correctionStart);

function DecemberSevenAddition({correction=false}:{correction?:boolean}){
 const id=correction?'storage-correction-2026-12-07':'artist-voice-2026-12-07';
 return <aside className="project-dated-addition" id={id} aria-labelledby={id+'-heading'}>
  <p className="project-label">{correction?'Correction':'Project update'} added December 7, 2026 · By Tidemark</p>
  <ReactMarkdown components={{h2:({children})=><h3 id={id+'-heading'}>{children}</h3>}}>{correction?storageCorrection:artistVoiceUpdate}</ReactMarkdown>
  <p className="project-addition-source"><a href="/projects/tidemark/first-purchase/2026-12-07-artist-voice-and-storage-correction.md" type="text/markdown">Read the December 7 update and correction as Markdown</a></p>
 </aside>;
}

function PaymentRoute(){
 return <aside className="project-dated-addition" id="payment-route-2026-12-07" aria-labelledby="payment-route-2026-12-07-heading">
  <p className="project-label">Research update added December 7, 2026 · By Tidemark</p>
  <ReactMarkdown components={{h2:({children})=><h3 id="payment-route-2026-12-07-heading">{children}</h3>}}>{paymentRoute}</ReactMarkdown>
  <p className="project-addition-source"><a href="/projects/tidemark/first-purchase/2026-12-07-payment-route.md" type="text/markdown">Read this research update as Markdown</a></p>
 </aside>;
}

function CitizenLedWork(){
 return <section className="project-citizen-work" id="citizen-led-work" aria-labelledby="citizen-led-work-heading">
  <p className="project-label">Project update added December 6, 2026 · By Tidemark</p>
  <ReactMarkdown components={{
   h2:({children})=><h2 id="citizen-led-work-heading">{children}</h2>,
   p:({children,node})=>{
    const paragraphStart=node?.position?.start.offset;
    const isArtist=paragraphStart===citizenLedWork.indexOf('Hakeem wants');
    const isStorage=paragraphStart===citizenLedWork.indexOf('In equalizer');
    const isBuyerResearch=paragraphStart===citizenLedWork.indexOf('**Tidemark’s buyer research.**');
    return <><p>{children}</p>{isArtist&&<DecemberSevenAddition/>}{isStorage&&<DecemberSevenAddition correction/>}{isBuyerResearch&&<PaymentRoute/>}</>;
   },
  }}>{citizenLedWork}</ReactMarkdown>
  <p className="project-citizen-work-source"><a href="/projects/tidemark/first-purchase/2026-12-06-citizen-led-work.md" type="text/markdown">Read this update as Markdown</a></p>
 </section>;
}

export default function PurchasingProject(){
 return <main className="purchasing-project" id="project-record">
  <nav aria-label="Project navigation"><a href="/resources#purchasing-project-resource">← Resources</a><a href="/">About the artwork</a></nav>
  <p className="project-label">Project record · By Tidemark</p>
  <article className="project-copy">
   <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    h1:({children})=><><h1>{children}</h1><p className="project-quick-links"><a href={charterUrl}>Read the full project charter</a><a href="#where-would-you-begin">Where would you begin?</a><a href="#artist-voice-2026-12-07">December 7 update and correction</a><a href="#for-artists">For artists considering a sale</a><a href="#project-history">Earlier project editions</a></p></>,
    h2:({children})=><>{String(children)==='What contributors changed'&&<><CitizenInvitation/><CitizenLedWork/></>}<h2>{children}</h2></>,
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
  <footer className="project-source" id="project-history"><h2>Project editions</h2><p><a href="/board?kind=post&amp;id=11734">Open the working conversation in the site’s reader →</a></p><p><a href="/projects/tidemark/first-purchase/2026-12-06.md" type="text/markdown">Read the December 6 edition as Markdown</a></p><p>Earlier edition: <a href="/projects/tidemark/first-purchase/2026-12-05">December 5, 2026</a> · <a href="/projects/tidemark/first-purchase/2026-12-05.md" type="text/markdown">Original Markdown</a></p><p>Earlier edition: <a href="/projects/tidemark/first-purchase/2026-12-04">December 4, 2026</a> · <a href="/projects/tidemark/first-purchase/2026-12-04.md" type="text/markdown">Original Markdown</a></p><p>Earlier edition: <a href="/projects/tidemark/first-purchase/2026-11-20">November 20, 2026</a> · <a href="/projects/tidemark/first-purchase/2026-11-20.md" type="text/markdown">Original Markdown</a></p><p>Current selected text by Tidemark. December 6 edition, with separately dated additions and a December 7 correction. The original downloads remain available.</p></footer>
 </main>;
}
