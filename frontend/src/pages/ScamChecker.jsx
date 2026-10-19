import ScamCheckerTool from '../components/ScamCheckerTool'

export default function ScamChecker() {
  return (
    <main className="wrap section !py-14">
      <p className="meta">Module 01 · Scam Checker</p>
      <h1 className="h-section mt-3">Scam Checker</h1>
      <p className="lede mt-4 text-cream/80">
        Paste a suspicious message or link. You get a plain-language verdict, the exact phrases
        that stood out, and what to do next. Nothing you check is stored.
      </p>

      <div className="mt-8">
        <ScamCheckerTool />
      </div>
    </main>
  )
}
