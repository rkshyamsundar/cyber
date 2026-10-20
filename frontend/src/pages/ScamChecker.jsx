import ScamCheckerTool from '../components/ScamCheckerTool'
import { PageHeader } from '../components/ui/kit'

export default function ScamChecker() {
  return (
    <main className="wrap section">
      <PageHeader
        eyebrow="Module 01 · Scam Checker"
        title="Check a message before you act"
        lede="Paste a suspicious message or link. You get a plain-language verdict, the exact phrases that stood out, and what to do next. Nothing you check is stored."
      />

      <div className="mt-8">
        <ScamCheckerTool />
      </div>
    </main>
  )
}
