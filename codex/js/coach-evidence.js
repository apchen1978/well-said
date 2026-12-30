// Stage 3 only. Keep aligned with TradeRadar's evidence-notes.js.
const proof={
  ae:['誰決定分批提貨？','Who controls the releases?','看採購簽回的提貨表。若第二批只有預估日，先談保留期限和逾期處置。','Check the signed release schedule. If the second date is tentative, negotiate an expiry and disposal terms.'],
  jp:['第三色一定要現在做嗎？','Does mint need to ship now?','若買方書面同意先展示第三色，改談兩色首批。預購可取消時，不先替買方備貨。','With written display-only approval, negotiate two launch colours. Do not stock mint against cancellable preorders.'],
  sg:['客戶會接受可拆內袋嗎？','Will a removable insert work?','看帶保護套的實機試裝和客戶簽樣。若拉鍊卡住，先改袋口，不排印刷。','Check device fit with the sleeve and signed sample. If the zip catches, revise the opening before printing.'],
  uk:['能先簽材料、晚點簽圖稿嗎？','Can materials precede artwork?','若設計方接受分開簽樣，先鎖無印工序。若沒人承擔改稿費，就不要承諾出貨日。','If design agrees, release blank materials separately. Keep dispatch open until someone accepts rework costs.'],
  de:['平均合格就能簽樣嗎？','Is the average length enough?','看最短與最長兩筆實測。若任一端超出 268–272 公分，先確認洗程、重測和返工責任。','Check both extremes. If either falls outside 268–272 cm, agree the wash cycle, retest and rework responsibility.'],
  us:['一件保固到底包哪些費用？','What does a warranty claim cover?','看維修商工單。若人工和退件另計，先拆開約定工資、急件上限與責任人。','Read a repair work order. If labour and returns are extra, agree rates, rush limits and ownership separately.'],
  au:['願意代存就代表願意買嗎？','Does storage transfer ownership?','看換色或取消時的付款條款。若沒寫誰付、何時付，先不拿代存交換降價。','Check the cancellation and colour-change clauses. Do not trade a discount for storage without a payer and due date.'],
  'tools-us':['兩張報價送到同一地點嗎？','Are both quotes priced to the same place?','把貨代明細與買方落地費用攤開。若交付地點不同，先對齊口徑再比 FOB 和 DDP。','Align freight and local charges. Compare FOB and DDP only after matching destinations.'],
}
export function coachEvidence(id,zh){
  const row=proof[id]
  return {question:row[zh?0:1],answer:row[zh?2:3]}
}
