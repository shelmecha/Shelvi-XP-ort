import { PixelIcon } from "../components/PixelIcon"

const deletedItems = [
  "spreadsheet_held_together_by_memory.xlsx",
  "why_is_this_a_manual_process.docx",
  "pipeline_v14_FINAL_final_v2.pdf",
  "unowned_ticket_from_2023.msg",
  "tribal_knowledge_that_lives_in_one_persons_head.txt",
  "dashboard_no_one_trusts.csv",
  "reply_all_thread_about_process.eml",
  "we_always_did_it_this_way.doc",
]

export function RecycleBinApp() {
  return (
    <div className="recycle-app">
      <PixelIcon name="recycle" size={86} />
      <h1>Recycle Bin</h1>
      <p>{deletedItems.length} items were removed during system cleanup.</p>
      <ul className="recycle-items">
        {deletedItems.map((item) => (
          <li key={item}>
            <PixelIcon name="document" size={16} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="recycle-hint">These cannot be restored. The systems are better now.</p>
    </div>
  )
}
