// grammar-why.js: why each wrong option is wrong, for the advanced grammar questions in grammar.js.
// GRAMMAR_WRONG[topicId][questionIndex][optionIndex] is a one-line reason; the right option is null.
// Original explanations for personal study.
export const GRAMMAR_WRONG = {
  "base-vs-pp": [
    [null, "make ＋ 人 後面直接接原形，不加 to。", "make ＋ 人 ＋ 過去分詞是「讓人被…」，這裡是員工自己看影片。", "make ＋ 人 後面不接 V-ing。"],
    ["have ＋ 物 後面接原形是「讓物去做」，合約不會自己審閱。", "V-ing 表示主動在做，合約不會自己審閱。", null, "have ＋ 物 後面不接 to 不定詞。"],
    ["助動詞 will 後面不能接加 s 的動詞。", "will 後面不接 V-ing（will be taking 才可以，但選項沒有 be）。", null, "will 後面不接過去式。"],
    ["be committed to 的 to 是介系詞，不接原形。", null, "介系詞 to 後面不接過去分詞。", "介系詞 to 後面不接第三人稱單數動詞。"],
  ],
  "subjunctive": [
    ["require that 子句用原形 be，不隨主詞變成 is。", "require that 子句用原形 be，不用 are。", null, "that 子句需要動詞，being 不能當主要動詞。"],
    [null, "recommend that 子句用原形，不加 s。", "recommend that 子句不隨主句時態變成過去式。", "that 子句需要動詞，V-ing 不能當主要動詞。"],
    ["It is important that 後面用原形，不加 s。", null, "It is important that 後面用原形，不用過去式。", "that 子句需要動詞，wearing 不能當主要動詞。"],
    ["insist 表示要求時 that 子句用原形，不加 s。", "insist 表示要求時 that 子句用原形，不用過去式。", "that 子句需要動詞，wearing 不能當主要動詞。", null],
    [null, "request that 子句用原形 be，不用 is。", "request that 子句用原形 be，不隨主句變成過去式。", "that 子句需要動詞，being 不能當主要動詞。"],
  ],
  "imperative": [
    ["Please 後面接原形動詞，不接 V-ing。", null, "Please 後面接原形動詞，不接過去式。", "Please 後面直接接原形，不加 to。"],
    ["祈使句要用原形開頭，Being 不能當主要動詞。", "Been 是過去分詞，不能單獨當主要動詞。", null, "To be 開頭的句子沒有主要動詞，不是完整的祈使句。"],
    [null, "主句需要原形動詞，V-ing 不能當祈使句的動詞。", "contacts 前面沒有主詞，祈使句也不加 s。", "主句需要原形動詞，不能用 to contact。"],
    ["Do not 後面接原形，不加 s。", "Do not 後面接原形，不接 V-ing。", "Do not 後面接原形，不接過去分詞。", null],
  ],
  "word-forms": [
    ["your 後面需要名詞，apply 是動詞。", "applicant 是「申請人」，你不會提交一個人。", null, "applying 當名詞是「申請這個動作」，提交的是文件，用 application。"],
    ["careful 是形容詞，不能修飾動詞 reviewed。", null, "care 是名詞或動詞，不能放在主詞和動詞之間修飾動詞。", "carefulness 是名詞，不能修飾動詞。"],
    ["significance 是名詞，a 後面已經有名詞 increase，這裡要形容詞。", "副詞不能修飾名詞 increase。", null, "signify 是動詞，不能放在冠詞和名詞之間。"],
    ["professional 是形容詞，不能修飾動詞 handled。", null, "profession 是名詞（職業），句尾不需要名詞。", "professionalism 是名詞，句尾不需要名詞。"],
  ],
  "pronouns": [
    ["by 是介系詞，後面不接主格 he。", "by his 後面還要接名詞，句子就不完整。", "by him 是「被他」或「在他旁邊」，不是「獨自」。", null],
    [null, "名詞前面不能用主格 they。", "名詞前面不能用受格 them。", "theirs 是所有格代名詞，後面不再接名詞。"],
    ["They who 不是英文的固定說法。", null, "Them 是受格，不能當主詞。", "These who 不是英文的固定說法，要說 Those who。"],
    ["名詞前面要用所有格，不用 it。", "it's 是 it is 的縮寫，不是所有格。", null, "itself 是反身代名詞，不能放在名詞前面。"],
  ],
  "passive": [
    ["主動 completed 需要受詞，但報告是被完成的，空格後面也沒有受詞。", null, "has completing 不是正確的動詞形式。", "現在式 completes 和 last week 不合，而且報告是被完成的。"],
    ["arrive 是不及物動詞，沒有被動 was arrived。", null, "arrive 不能用被動 has been arrived。", "was arriving at 後面還要接地點，且句子已經有 at the warehouse。"],
    ["主動 require 是「需要」，訪客不是發出要求的人。", "主動進行式是「正在要求」，訪客是被要求的。", null, "句子需要主要動詞，requiring 不能單獨使用。"],
    [null, "空格後面有受詞 a new campaign，不用被動。", "被動且是過去式，和受詞及 next month 都不合。", "句子需要主要動詞，launching 不能單獨使用。"],
  ],
  "participles": [
    ["sign 是原形動詞，不能直接修飾名詞 documents。", "signing documents 是「正在簽的文件」，文件不會自己簽。", null, "signs 是動詞或複數名詞，不能修飾名詞。"],
    ["surprised 是「感到驚訝的」，用來形容人；新聞是令人驚訝的。", null, "surprise 是名詞或動詞，這裡需要形容詞。", "副詞不能修飾名詞 news。"],
    ["interest 是名詞或動詞，不能接在名詞後面修飾。", "interesting 是「令人感興趣的」，這裡是客人自己有興趣。", null, "interests 是動詞或複數名詞，句子已經有主要動詞 should call。"],
    ["grown demand 是「已經長成的需求」，不是「正在成長」。", null, "grow 是原形動詞，不能修飾名詞。", "grows 是動詞，不能修飾名詞。"],
  ],
  "tenses": [
    ["since 2015 表示從過去持續到現在，不用現在簡單式。", "過去式表示已經結束，和 since 不合。", null, "since 表示持續一段時間，要用完成式，不用現在進行式。"],
    ["as soon as 的時間子句，指未來也用現在式，不用 will。", null, "過去式和「未來會聯絡你」的情境不合。", "子句需要主要動詞，arriving 不能單獨使用。"],
    ["last month 是過去時間，不用現在式。", "現在完成式不能和 last month 這種明確過去時間連用。", null, "will open 是未來，和 last month 不合。"],
    ["By the time ＋ 過去式，另一件事要用過去完成式，不用現在式。", "主句說的是過去的事，不用現在完成式。", "主句說的是過去的事，不用未來式。", null],
  ],
  "agreement": [
    ["主詞是 list（單數），不用複數動詞 are。", null, "主詞單數，而且這是現在的情況，不用 were。", "have been 是複數；主詞 list 是單數。"],
    ["a number of ＋ 複數名詞要用複數動詞，不用 has。", null, "is 是單數 be 動詞，而且 complained 需要 have 構成完成式。", "was 是單數，而且 complained 前面需要 have。"],
    [null, "主詞是 Each（單數），不用 are。", "主詞是 Each（單數），不用 were。", "句子需要變化過的動詞，原形 be 不能當主要動詞。"],
    ["along with 帶出的名詞不算主詞，主詞 The manager 是單數。", null, "主詞是單數，不用 were。", "have been 是複數，而且 have been attending 和主詞不合。"],
  ],
  "prep-vs-conj": [
    ["Although 是連接詞，後面要接完整子句，不接名詞片語。", null, "Because 是連接詞，後面要接子句；而且大雨不是活動照常的原因。", "However 是副詞，不能直接接名詞片語。"],
    [null, "because of 是介系詞，後面接名詞，不接完整子句。", "due to 後面接名詞，不接完整子句。", "despite 後面接名詞，而且意思相反。"],
    ["While 是連接詞，後面要接子句，不接名詞 the meeting。", null, "When 後面通常接子句，When the meeting 不完整。", "Although 是連接詞，後面要接子句，而且意思不合。"],
    ["Despite 後面接名詞片語，不接完整子句。", "Because of 後面接名詞，而且意思不合。", null, "In spite of 後面接名詞片語，不接完整子句。"],
  ],
  "time-prep": [
    ["until 表示持續到某時，用在持續的狀態；「收到」是一個期限。", null, "within 後面接一段時間（例如 within 30 days），不接日期。", "during 後面接一段期間或事件，不接日期。"],
    ["by 表示期限，remain closed 是持續的狀態，用 until。", "on further notice 不是英文的說法。", null, "for 後面接一段時間長度，不接 further notice。"],
    [null, "since 接過去的時間點，不接「三個工作天」這段時間。", "at 接時間點，不接一段時間。", "until 接時間點，不接一段時間長度。"],
    ["while 是連接詞，後面要接子句。", "for 後面接時間長度，不接事件名詞。", "among 用在三者以上的人或物之間，不用於時間。", null],
  ],
  "gerund-infinitive": [
    ["look forward to 的 to 是介系詞，不接原形。", null, "介系詞 to 後面不接過去式。", "介系詞 to 後面不接 be seeing。"],
    ["decide 後面接 to ＋ 原形，不接 V-ing。", null, "decide 後面要加 to，不能直接接原形。", "decide 後面不接過去式。"],
    ["avoid 後面接 V-ing，不接原形。", "avoid 後面接 V-ing，不接 to 不定詞。", "avoid 後面不接過去式。", null],
    [null, "agree 後面接 to ＋ 原形，不接 V-ing。", "agree 後面要加 to，不能直接接原形。", "agree 後面不接過去式。"],
  ],
  "relative": [
    ["who 後面要接動詞，這裡接的是名詞 resumes。", "which 指物，而且後面不能直接接名詞表示所屬。", null, "whom 是受格，後面不能直接接名詞。"],
    ["逗號後面的補充說明（非限定）不能用 that。", "先行詞 software 是物，不能用 who。", null, "what 本身就含先行詞，前面已經有 The software。"],
    ["先行詞 manager 是人，不能用 which。", "whose 後面要接名詞，這裡接的是動詞 hired。", null, "whom 是受格；這裡需要當 hired 的主詞。"],
    ["which 在子句裡要當主詞或受詞，但子句 the conference will be held 已經完整。", null, "that 在子句裡也要當主詞或受詞，這裡子句已經完整。", "who 指人，先行詞是 hotel。"],
  ],
  "conditionals": [
    [null, "if 條件子句指未來也用現在式，不用 will。", "主句是 will process，條件子句不用過去式。", "have submitting 不是正確的動詞形式。"],
    [null, "Would you require 是問句，不能當條件的倒裝。", "Do you require 是問句，不能這樣接主句。", "Had 倒裝要接過去分詞（Had you required），而且主句是 please。"],
    ["與現在事實相反的假設，不用 am。", "was being 是過去進行式，不用於這種假設。", null, "if 子句需要變化過的動詞，原形 be 不對。"],
    [null, "Have we known 不是條件句的倒裝。", "Should 倒裝接原形（Should we know），表示未來可能，和 would have changed 不合。", "Were 倒裝接名詞或形容詞，不接過去分詞 known。"],
  ],
  "comparison": [
    ["very 不能修飾比較級 higher。", null, "so 不能直接修飾比較級。", "too 不能直接修飾比較級；too high 是「太高」，意思也不對。"],
    ["quick 是原級，前面也缺冠詞，句子不完整。", "quick 的比較級是 quicker，不是 more quick。", null, "quicker 是比較級，後面要有 than 比較的對象。"],
    ["as ... as 中間用原級，不用比較級。", "as ... as 中間用原級，不用最高級。", "be 動詞後面需要形容詞，不是副詞。", null],
    ["Of all ... 是三者以上，要用最高級 most。", null, "much 不能放在 the 和形容詞之間形成最高級。", "very 不能放在 the 和形容詞之間形成最高級。"],
  ],
  "causative": [
    [null, "have ＋ 人 後面接原形，不接過去分詞。", "have ＋ 人 ＋ V-ing 是「讓人持續在做」，這裡是一次指派。", "have ＋ 人 後面不加 to。"],
    ["have ＋ 物 後面不接原形；印表機不會自己修。", "印表機不會自己修，不用 V-ing。", null, "have ＋ 物 後面不加 to。"],
    ["let ＋ 人 後面不加 to。", "let ＋ 人 後面不接 V-ing。", null, "let ＋ 人 後面不接過去式。"],
    ["get ＋ 人 要加 to，不能直接接原形。", null, "get ＋ 物 ＋ 過去分詞才用 checked，這裡的對象是人。", "get ＋ 人 ＋ V-ing 是「讓人開始做」，這裡是請他檢查一次，用 to check。"],
  ],
  "quantity": [
    ["many 接可數複數名詞；information 不可數。", null, "several 接可數複數名詞。", "a few 接可數複數名詞。"],
    ["much 接不可數名詞；employees 可數。", "little 接不可數名詞；employees 可數。", null, "a great deal of 接不可數名詞。"],
    ["a much of 不是英文的說法。", null, "a little of 不是這個意思，也不接 rooms。", "a deal of 不完整，要說 a great deal of，而且接不可數名詞。"],
    ["few 接可數名詞；feedback 不可數。", "many 接可數名詞；feedback 不可數。", null, "several 接可數名詞；feedback 不可數。"],
  ],
  "connectors": [
    ["because 是連接詞，不能放在分號後面接逗號。", null, "but 是連接詞，不能放在分號後面接逗號；意思也相反。", "although 是連接詞，不能放在分號後面接逗號；意思也不對。"],
    ["both 固定搭配 and，不搭 or。", "both 固定搭配 and，不搭 but。", null, "nor 搭配 neither，不搭 both。"],
    ["both 搭配 and，不搭 or。", "neither 搭配 nor，不搭 or。", null, "not only 搭配 but also，不搭 or。"],
    ["not only 搭配 but also，不用 and。", null, "not only 搭配 but also，不用 or。", "not only 搭配 but also，不用 so。"],
  ],
};
