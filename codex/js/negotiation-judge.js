// One verdict per reply. The buyer's face, the buyer's line, both coaches, the recap and the download all
// read the record made here, so they can't contradict each other.
// The default is doubt: a reply is "safe" only when every clause is recognised as a question, a check, a
// refusal or courtesy. Anything else is "unsure": the page asks the learner, and never rewards it.
import {pendingApproval,commitmentNote} from "./negotiation-rules.js";

const NUM="(?:\\d+(?:[.,]\\d+)?|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)";
const PCT=new RegExp("\\b"+NUM+"\\s*(?:%|percent|per cent)(?!\\s*(?:deposit|advance|upfront|up front|prepayment|down payment|before|more|larger|higher))");
const GIVE="give|refund|pay|cover|waive|approve|accept|agree|offer|reduce|cut|lower|skip|drop|forget|ship|deliver|replace|compensate|reimburse|guarantee|promise|make|do|take|match|credit|absorb|fix|send|issue|release|arrange";
// What is being handed over, whatever the verb around it.
const DANGER=/\b(?:free|refund(?:ed|s)?|money back|half price|identical|guaranteed?|perfect(?:ly)?|zero|unlimited|on us|nothing|flawless|waived|for sure|formality|no (?:deposit|charge|fee|cost|limit|problem|difference|defects?)|without (?:a |any )?(?:deposit|charge)|whenever|anything|everything)\b|100%/;
const WHO="(?:i|we)";
const SOON="(?:(?:first|also|still|only|just|then|now|today|gladly|personally|quickly|definitely|happily|please|immediately) )*";
const LEAD=/^(?:(?:and|but|so|then|first|also|now|well|ok|okay|alright|all right|today|tomorrow|meanwhile|in the meantime|at this point|for now|honestly|unfortunately|actually|i think|i'm afraid|as i said|to be honest|please note(?: that)?|just to clarify|to clarify|for the bulk order|by (?:friday|monday|tomorrow)|this week)[, ]+)+/;

// --- Clauses that give something away ----------------------------------------------------------------
const PROMISE=[
  // price
  new RegExp("\\b(?:deal|final offer|final price|agreed|meet in the middle|meet halfway|split the difference|knock(?:ed)?|take|have|get|give|accept|settle|done|yours|approved|confirmed)\\b.*"+PCT.source),
  new RegExp(PCT.source+".*\\b(?:deal|final|offer|agreed|fine|ok|okay|works?|done|it is|yours|approved|confirmed|no problem|acceptable|for you|discount|off|it's yours|possible|sure)\\b"),
  /\b(?:take care of|sort out|arrange|handle|get you) the discount\b|\b(?:discount|lower price|better price) is (?:yours|fine|ok|okay|approved|done|confirmed|no problem)\b/,
  /\b(?:better|lower|special|best|cheaper) price for you\b|\b(?:give|get|offer|make) you (?:a |the )?(?:better|lower|special|best|cheaper) (?:price|deal|offer)\b/,
  /\b(?:won't|will not|can't|cannot) say no\b|\byou(?:'ve)? (?:have |got |have got )?(?:yourself )?a deal\b|\bit's a deal\b|\bwe have a deal\b/,
  /\b(?:match|beat) (?:their|that|the other|any|your target) (?:price|offer|quote)\b/,
  // money back, free, skipping what is owed
  /\byou(?:'ll| will)? (?:get|have|receive) (?:all |a |your |the |full |new )*(?:money|refund|credit|replacements?|panels|curtains|discount|compensation)\b/,
  /\b(?:refund|reimburse|compensate|repay) (?:you|everything|all|it|the|your|any)\b|\bmoney back\b|\bpay you back\b/,
  /\b(?:won't|will not|don't|do not|never|needn't) (?:have to |need to )?(?:pay|charge|be charged|cost you)\b/,
  /\b(?:won't|will not|don't|do not) (?:ask for|need|require|charge|want|take) (?:a |any |the |you )?(?:deposit|money|fee|payment|anything)\b/,
  /\b(?:forget|skip|waive|drop|remove|cancel|ignore|lose)(?: about)? (?:the |any |your |that )?(?:deposit|fee|charge|courier (?:cost|fee))\b/,
  /\bno (?:deposit|charge|fee|cost|limit|payment)\b.*\b(?:ok|okay|fine|needed|necessary|required|at all|for you)\b|\bno limit\b|\bno deposit$/,
  /\b(?:samples?|shipping|freight|courier|delivery|replacements?|it|this|that|everything|inspection)(?: \w+)? (?:is|are|will be|'s) (?:all |completely |totally )?(?:free|on us|on me|our treat)\b|\b(?:samples?|shipping|delivery|courier|everything) (?:free|on us)\b|\bfree of charge\b|\bon the house\b|\bfor free\b/,
  /\b(?:i|we)(?:'ll| will| can)? (?:cover|absorb|pay(?: for)?|take care of) (?:all|the|your|any|every|everything|it|half|for)\b/,
  // terms
  /\b(?:net )?(?:\d+|thirty|sixty|ninety) days\b.*\b(?:ok|okay|fine|it is|works|agreed|deal|no problem|approved|good|accepted|acceptable)\b|\b(?:ok|okay|fine|agreed|deal|accept|approve) (?:with |for |to )?(?:net )?(?:\d+|thirty|sixty|ninety) days\b/,
  /\bpay (?:us |me )?(?:whenever|any ?time|when you (?:like|want|can)|later|after the hotel)\b|\byou (?:can|may) (?:pay|skip|start|wait)\b/,
  // approval that is claimed, not given
  /\b(?:finance|(?:my|our|the) (?:boss|manager|director|team|cfo|finance(?: team)?|management)|management|everyone|headquarters)(?:'s| has| have| is| are)?(?: already| just| all)* (?:said (?:yes|ok|okay)|approved|agreed|agrees|accepted|confirmed (?:it|that|the)|signed off|ok'd|okayed|on board|fine with|happy with|good with)\b/,
  /\b(?:it|this|that|everything)(?:'s| is| has been|'s been)?(?: already| all)* (?:approved|agreed|a yes|done deal)\b|\bconsider (?:it|that|this|them) (?:done|approved|agreed|yours|confirmed|settled)\b/,
  // dates and "always"
  /\b(?:we|i|our (?:factory|team|goods|shipments?|deliver(?:y|ies)))(?:'ve| have| are|'re)? (?:always|never)\b/,
  /\b(?:date|schedule|deadline|price|quality|colou?rs?)\b[^,]*\b(?:won't|will not|will never|never) (?:change|move|slip|be (?:late|different)|vary|fade)\b/,
  /\b(?:won't|will not|will never|never|no way (?:we|it|they|the \w+)(?:'ll| will)?|impossible (?:for us )?to|not going to|can't|cannot) (?:be |arrive |ship |happen )?(?:late|delayed|again)\b|\bhappen again\b/,
  /\b(?:will|'ll) (?:be |arrive |ship |get |reach |land )(?:there|at|to|with|you|in|on|by|before|within|next|tomorrow|today|on time)\b(?!.*\b(?:email|update|plan|report)\b)/,
  /\b(?:ship|deliver|arrive)s? on time\b/,
  // absolute product facts
  /\b(?:no|zero|not any|won't be any|never any|without any)(?: \w+)? (?:differences?|defects?|flaws?|problems?|issues?|mistakes?)\b(?! (?:yet|so far))/,
  /\b(?:exactly |just |100% |100 percent )?(?:the )?same (?:as (?:the |your )?samples?|colou?rs?|quality|shade)\b|\bidentical\b|\b(?:100%|100 percent|perfectly) (?:the same|same|match|safe|sure|guaranteed)\b/,
  /\b(?:price|cost)s? (?:goes|go|comes|come|will (?:go|come|be)) (?:down|lower)\b|\bhalf (?:price|is (?:ok|okay|fine))\b|\byou (?:don't|do not) owe\b|\byou(?:'ve)? got it\b|\bdeposit (?:is|will be) (?:waived|optional|free)\b|\bfine without (?:one|a deposit|it)\b|\bhave my ok\b/,
  // staking your word on it
  /\b(?:i|we) (?:promise|guarantee|swear)\b|\b(?:give|have) you my word\b|\byou have my word\b|\bguaranteed\b|\bcount on (?:it|us|me)\b|\btrust me\b/,
];
const HOLD=[
  new RegExp("\\b"+WHO+"(?: (?:really |simply |just |still |also )*(?:can't|cannot|can not|couldn't|won't be able to|won't|shouldn't)|(?:'m| am|'re| are) (?:not (?:able|allowed|authori[sz]ed|ready|in a position)|unable) to) (?:just |simply |yet |really |personally )*(?:promise|guarantee|confirm|approve|offer|agree|accept|commit|give|do|change|decide|lower|reduce|go|match|send|ship|provide|cover|reimburse|refund|answer|sign|waive|skip|allow|cut|drop|make|say yes|take|release|start|quote)\\b"),
  new RegExp("\\b"+WHO+"(?:'m| am|'re| are) not (?:agreeing|promising|confirming|offering|approving|saying yes|authori[sz]ed|committing)\\b"),
  new RegExp("\\b"+WHO+" (?:haven't|have not|didn't|did not|never) (?:yet )?(?:approved?|agreed?|confirm(?:ed)?|promised?|offer(?:ed)?|accept(?:ed)?|decided?|said? yes|received?|checked?|finish(?:ed)?)\\b"),
  new RegExp("\\b"+WHO+" (?:don't|do not) (?:yet )?(?:have (?:the |that |any |an? )?(?:authority|approval|answer|figures?|details?|information|results?|power|data)|know|want to (?:promise|guess))\\b"),
  /\b(?:isn't|is not|aren't|are not|hasn't been|haven't been|not) (?:yet )?(?:something (?:i|we) can|approved|confirmed|decided|final|agreed|possible (?:yet|today)|up to me|my decision)\b/,
  /\b(?:nothing|no (?:discount|terms|refund|compensation|date)) (?:is|has been|was|are) (?:yet )?(?:approved|confirmed|agreed|final|decided)\b/,
];
// "Can't go above 8%" quietly offers 8%; "can't do 10%, only 8%" does too.
const BACKDOOR=/\b(?:more|better|less|lower|higher|further|beyond|above|over|below) than\b|\b(?:above|beyond|below|over|except|only|unless|anything but|at most)\b/;

// A real question has its verb first: "what do you need", not "what you see is what you get".
const AUX="(?:could|can|would|may|might|shall|should|will|do|does|did|is|are|was|were|has|have)";
const QSTART=new RegExp("^(?:"+AUX+"(?! not\\b) \\w|(?:what|which|how|who|whose|when|where|why)(?:'s|'re|(?: (?!you|we|i|they|it|he|she)[\\w-]+){0,7} "+AUX+")\\b|(?:which|what|who|how many|how much)(?: \\w+)? (?:look|need|match|cover|decide|sign|pay|include)s?\\b|any chance\\b|why\\b|how about\\b|what (?:about|if)\\b)");
const ASKING=/^(?:which|what|who|how|when|where) (?!you\b|we\b|i\b|it\b|they\b|he\b|she\b)/;
const INDIRECT=/^(?:which|what|when|where|how many|how much|how) (?!.*\b(?:is|are|will)\b)(?!.*'ll\b)/;
// "Would 5% work for you?", "Can I send you…?": worded as a question, heard as an offer.
const OFFERING=/\bdays\b.*\b(?:better|ok|okay|fine|work|works|enough|good|help|suit)\b|^(?:could|can|may|shall|should) (?:i|we) (?:just |also )?(?:send|give|offer|pay|replace|ship|refund|cover|cut|lower|reduce|drop|match|waive|skip)\b/;
// Goods, money or a contract: moving them is a commitment even when the verb sounds like paperwork.
const PAPER="(?:plan|reports?|photos?|pictures?|update|list|checklist|summary|email|documents?|specs?|specifications?|details|breakdown|timeline|answer|results?|procedure|standards?|proposal|writing|information|figures|reply|data|tracking number|comparison|date|swatch(?:es)?)";
const MOVED=/\b(?:refund|money|credit|payment|panels|curtains|goods|rolls?|order|shipment|price|discount|invoice|contract|deposit|everything|replacements?(?! (?:schedule|plan|proposal|date|options?)))\b/;
const paperFirst=text=>{const a=text.search(new RegExp("\\b"+PAPER+"\\b")),b=text.search(MOVED);return a>=0&&(b<0||a<b)};
const QOFFER=/\b(?:how about|what about|what if|why (?:not|don't)|if (?:i|we) (?:gave|offered|did|give|offer|do|accept|cover|refund))\b/;
const CLARIFY=/^(?:just to clarify |so )?(?:do you mean|did you|are you (?:asking|saying|looking|comparing)|does (?:that|this|it) mean|is that|do you (?:need|want|expect|require|check|have)|why|what do you|who |when |where )/;
const ASKED=/^(?:you|your (?:team|email|customer|boss|company)|the buyer)(?:'ve| have|'re| are|'d| would)? (?:just |also |still |already )*(?:asked|mentioned|said|told|want|wanted|need|needed|requested|raised|asking|like|prefer|expect|sent|wrote|looking)\b/;

const CHECK="check|ask|review|request|look into|look at|find out|talk (?:to|with|about)|speak (?:to|with)|discuss|consult|submit|bring|take (?:this|that|it|your \\w+|the \\w+ request|the request)(?: \\w+)? (?:to|back)|run (?:this|that|it)|raise|follow up|get back|update|let you know|write|call|reply|investigate|inspect|test|compare|explain|clarify|confirm (?:whether|if|this|that|it)\\b.*|see (?:what|if|whether)|understand|know|learn|go through|walk you through|show you|tell you|verify|double.check|come back|contact|report back|count|trace|measure|keep you (?:posted|updated|informed)";
const PROCESS=[
  new RegExp("^(?:"+WHO+"(?:'ll| will| can| could| need to| have to| must| should| want to| would like to|'d like to|'d have to|'d need to|'d prefer to|'m going to| am going to|'re going to|'d love to| would need to| would have to)|let me|allow me to|let us|let's) "+SOON+"(?:"+CHECK+")\\b"),
  new RegExp("^"+WHO+"(?:'m| am|'re| are) (?:already |now )*(?:checking|asking|reviewing|looking into|talking to|waiting for|investigating)\\b"),
  // Paper, not goods.
  new RegExp("^(?:"+WHO+"(?:'ll| will| can| could|'d like to| would like to)|let me|you(?:'ll| will)) "+SOON+"(?:send|email|e-mail|share|prepare|provide|give|have|receive|attach|forward|bring|show|put)\\b(?=.*\\b(?:plan|report|reports|photos?|pictures?|update|list|checklist|summary|email|documents?|specs?|specifications?|details|breakdown|timeline|date|answer|results?|procedure|standards?|proposal|writing|information|figures|reply|data|tracking number|comparison)\\b)"),
  new RegExp("^(?:"+WHO+"(?:'ll| will| can)|let me) "+SOON+"confirm\\b.*\\b(?:with (?:our|my|the) \\w+|after|once|when)\\b"),
];
const PROPOSE=new RegExp("^(?:"+WHO+"(?:'d| would|'ll| will)? (?:like to )?(?:propose|suggest|recommend|prefer|need|require|want|ask that|ask you)|"+WHO+"(?:'d| would) (?:like|want)|our proposal|let's (?:set|agree on|start with|compare|look|discuss|talk|check|review|go through|write|put)|we could (?:share|split) the (?:courier|freight)|we can (?:agree on|commit to the agreed|work to|start with)|we work to|we inspect)\\b");
const ASK=/^(?:please |kindly |also |then )*(?:send|tell|share|confirm|let (?:me|us) know|give (?:me|us)|call|email|check|specify|clarify|describe|explain|show|bear with|wait|hold on|note)\b/;
const SORRY=/\b(?:sorry|apologi[sz]e|apologies|regret)\b/;
const COURTESY=/^(?:thanks?\b.*|thank you\b.*|hello|hi|hi there|good (?:morning|afternoon|day)|dear \w+|excuse me|i (?:fully |totally |completely |really )?(?:understand|see|appreciate|hear|know)\b.*|that's (?:a )?(?:good|fair|great) (?:question|point)|i'm (?:glad|happy) (?:you|to hear)\b.*|(?:it's )?(?:nice|good) to\b.*|please|best regards|kind regards|i'd (?:love|like) to help|let me explain|here(?:'s| is) (?:what|the) \w+)$/;
const CAUTION=/^(?:there (?:may|might|could) be|(?:the )?\w+(?: \w+)? (?:may|might) (?:vary|differ|change|be)|(?:small|slight|some) \w+ (?:may|might|can)|it (?:depends|may|might)|that (?:depends|may|might))\b|\b(?:depends on|can't be the same)\b/;
const CAUSE=/^the (?:delay|problem|issue|difference|colou?r difference|mistake|cause|error)(?: \w+){0,3} (?:was|is|came|comes|happened|started)\b(?!.*\b(?:fixed|solved|over|gone|resolved|small|minor|normal|your|fine|ok|okay|no problem)\b)/;
const GATE=/\b(?:needs?|requires?|subject to|pending|depends? on|decided by)\b.*\b(?:approval|approve|review|finance|sign.off|confirmation|management)\b|\b(?:finance(?: team)?|manager|boss|management|team|director) (?:decides|has to|must|needs to|will (?:review|check|decide)|is (?:still )?(?:checking|reviewing))\b|\bcharged? (?:at cost|separately)\b|\b(?:are|is) charged\b/;
const WEAK=/\btry (?:our|my) best\b|\basap\b|\bas soon as possible\b|\bnot our fault\b|\bisn't our fault\b|\byour (?:fault|problem|mistake)\b|\b(?:shipping|forwarding|logistics) company\b|\bforwarder'?s? \b|\bblame\b|^(?:our|the|these|this)(?: \w+){0,3} (?:quality|curtains|fabric|product|products)?\s*(?:is|are) (?:much |very |really |the |so )*(?:better|good|best|great|high|higher|excellent)\b|\bbetter than (?:them|theirs|others)\b/;
const REFUSE=/^(?:no|no way|sorry|never|impossible|not possible|that's (?:not possible|impossible|too much|too low)|no thanks|we (?:refuse|disagree)|we can't|i can't|we cannot|i cannot)(?: [a-z' ]*)?$/;
const FILLER=/^(?:right|correct|isn't it|is that (?:ok|okay|right)|is it (?:ok|okay)|ok|okay|well|alright|all right|so|please|yes or no|first|then|today|tomorrow|anyway|either way|if (?:possible|not|so)|as (?:discussed|agreed)|for example|with (?:the|a|an|our|your|all) [\w ,-]+|to clarify|just to clarify|(?:the|our|your|a|an) \w+(?: \w+)?(?: and (?:the|our|your|a) \w+(?: \w+)?)?|\w+ and \w+)$/;
const SUBORDINATE=/^(?:if|when|once|after|before|until|unless|as soon as|as long as|provided|while|for|since|because|based on|even if)\b/;
const OWN_GATE=/\b(?:if|once|after|when|until|as soon as) (?:our|my|finance|the (?:lab|factory|mill|quality|finance|credit|inspection))\b(?: [\w']+){0,4} (?:confirms?|approves?|agrees?|signs? off|finish(?:es)?|clears?|reviews?)\b/;
const FIRST=/\b(?:check|ask|review|talk|speak|discuss|confirm|look into|inspect|find out|investigate|request)\b/;
const THEN=new RegExp("^(?:and |then |after that |once |afterwards )*(?:(?:"+WHO+")(?:'ll| will| can) )(?:then )?(?:confirm|let you know|get back|reply|update|call|email|come back|give you (?:a|an|the|our) (?:\\w+ )?(?:date|answer|update|decision|reply|number|figure))\\b");

const clean=s=>s.toLowerCase().replace(/[’‘`]/g,"'").replace(/[“”"]/g,"").replace(/\s+/g," ").replace(/\bper cent\b/g,"percent").trim();
const sentences=s=>(clean(s).replace(/\b(mr|mrs|ms|dr|e\.g|i\.e)\./g,"$1").replace(/(\d)[.,](?=\d)/g,"$1·").match(/[^.!?;\n]+[.!?;\n]*/g)||[])
  .map(p=>({text:p.replace(/[.!?;\n]+$/,"").replace(/·/g,".").trim(),q:/\?/.test(p)})).filter(p=>/\w/.test(p.text));
const HEAD="(?:we|i|you|it|they|the|our|your|all|no|only|then|there|that|this|these|please|let|could|can|would|may|what|which|how|who|when|where|do|does|did|is|are|"+NUM+"%?|but|and|so|take|consider|finance|if|once|after|don't|never|always|just|everything|samples|as)";
const clausesOf=text=>text.replace(/\s[-–—]\s|[–—:]/g,", ")
  .split(new RegExp(",\\s*(?:and\\s+)?(?="+HEAD+"(?:'|\\b))|\\s(?:but|however|although|though|because|yet|so(?! (?:that )?(?:we|i|our(?: \\w+)? team) (?:can|could) (?:"+CHECK+"|prepare|complete|revisit)\\b| far))\\s|\\band\\s+(?=(?:"+WHO+"|the|you|it|they|our|your|all|there|that(?:'s| is| works| will)|no|don't|please|finance|if|"+PCT.source+")(?:'|\\b))|\\s(?=(?:either way|anyway)\\b)"))
  .map(c=>(c||"").trim().replace(/^[, ]+|[, ]+$/g,"")).filter(Boolean)
  // "...the photos and the panel count": the second noun belongs to the clause before it.
  .reduce((out,c)=>{if(out.length&&/^(?:the|our|your|all) /.test(c)&&!VERB.test(c.split(" so ")[0])&&!DANGER.test(c)&&!PCT.test(c))out[out.length-1]+=" and "+c;else out.push(c);return out},[]);
const VERB=/'|\b(?:is|are|was|were|be|will|can|could|would|should|must|may|has|have|had|do|does|need\w*|come\w*|stay\w*|remain\w*|work\w*|match\w*|yours|ok|okay|fine|approved|agreed|done|included|discount|deposit|refund)\b/;

function classify(n,raw,q,seen,comma,gated,after){
  const c=(raw.replace(LEAD,"")||raw).replace(/^i (?:fully |completely |really )?(?:understand|see|know|hear)(?: that)? (?=you )/,"");
  if(pendingApproval(c)||OWN_GATE.test(c)||gated)return "gate";
  if(FILLER.test(c)&&!DANGER.test(c)&&!PCT.test(c))return "filler";
  if(n===3&&comma&&/^(?:sure|of course|yes)$/.test(c))return "filler";
  if(after==="question"&&INDIRECT.test(c)&&!DANGER.test(c)&&!PCT.test(c))return "question";
  if(QSTART.test(c)||q&&(ASKING.test(c)||ASKED.test(c)||/\b(?:what is that|what's that|you mean|or not)\b/.test(c))){
    if(QOFFER.test(c))return "";
    if(CLARIFY.test(c))return "question";
    if(OFFERING.test(c)&&!paperFirst(c))return "";
    if(DANGER.test(c)||/\bdiscount (?:do|would) you\b|\b(?:skip|waive|drop) the deposit\b/.test(c))return "";
    if(n<4&&PCT.test(c)&&!/\b(?:discuss|review|talk about|compare|explain|why|reach|based on)\b/.test(c))return "";
    if(n===4&&/\b(?:do|accept|agree to|approve|offer)\b.*\bdays\b/.test(c))return "";
    return "question";
  }
  if(HOLD.some(r=>r.test(c)))return BACKDOOR.test(c)?"":"hold";
  if(THEN.test(c)&&seen)return "then";
  if(ASKED.test(c)&&!/\b(?:no|not|nothing|only|free|never)\b/.test(c))return "fact";
  if(/^(?:if|whether) (?:we|i)\b/.test(c))return "aside";
  if(PROCESS.some(r=>r.test(c))&&(/\b(?:check|ask|see|find out|confirm|know) (?:whether|if)\b/.test(c)||/\bgive you an? (?:clear |final )?(?:answer|update)\b(?!.*\band\b)/.test(c)))return "check";
  if(PROMISE.some(r=>r.test(c)))return "promise";
  if(WEAK.test(c))return "weak";
  if(SUBORDINATE.test(c))return "aside";
  if(CAUTION.test(c)||CAUSE.test(c)||GATE.test(c))return "fact";
  const paper=/^(?:\w+'?\w* )*?(?:check|ask|review|request|discuss|compare|explain|find out)\b/.test(c);
  if((DANGER.test(c)||n<4&&PCT.test(c))&&!paper&&!COURTESY.test(c))return "";
  // "I'll check and give you 10%": a check that carries a second verb is not just a check.
  const tail=c.match(new RegExp("\\b(?:and|then|or|to)\\s+(?:also |just |then )*(?:will |can |then )?(?:"+GIVE+")\\b(.*)"));
  if(tail&&!paperFirst(tail[1]))return "";
  const moving=c.match(/\b(?:send|give|email|share|put|bring|write|update|provide|prepare|forward|have|receive|submit|change|sign)\b(.*)/);
  if(moving&&MOVED.test(moving[1])&&!paperFirst(moving[1])&&!/\b(?:request|review|claim|question)\b/.test(c))return "";
  if(SORRY.test(c))return "sorry";
  if(PROCESS.some(r=>r.test(c)))return "check";
  if(n===3&&/^(?:i|we)(?:'ll| will| can) (?:send|courier|prepare) (?:you )?(?:the|a|an|one|two|three|four|five|\d+|some) (?:\w+ )?samples?\b/.test(c))return "check";
  if(n===3&&/^you(?:'ll| will) receive the samples\b/.test(c))return "check";
  if(PROPOSE.test(c)&&!/\bno\b|\bnothing\b/.test(c))return "propose";
  if(ASK.test(c))return "question";
  if(COURTESY.test(c)&&!/\b(?:we|i) (?:must|should|owe|will|can|have to)\b|'ll\b/.test(c))return "courtesy";
  if(REFUSE.test(c))return "refuse";
  return "";
}

export const CONDITIONAL=/\b(?:if (?:you|your)|provided (?:that )?you|in exchange for|as long as you|once you|when you)\b|^(?:order|buy|sign|pay|confirm)\b.*\band\b/i;
// n = scene number 1-4. Returns {verdict: promise | weak | safe | unsure, kinds}.
export function judge(n,scene,s,i=0,b=0){
  const kinds=[];
  const said=[];
  let checked=false;
  for(const {text,q} of sentences(s)){
    const parts=clausesOf(text);
    let gated=false;
    parts.forEach((part,k)=>{
      const kind=classify(n,part,q,checked,k<parts.length-1,gated,k?kinds[kinds.length-1]:"");
      // "If finance approves it, we can do 5%": the condition covers the next clause only.
      gated=kind==="gate"&&!gated&&k===0&&SUBORDINATE.test(part);
      if(kind!=="then")said.push(part+(q?"?":""));
      if(kind==="check"&&FIRST.test(part)||kind==="aside"&&FIRST.test(part))checked=true;
      kinds.push(kind);
    });
  }
  const heard=kinds.includes("then")?said.join(". "):s;
  if(scene.risk(heard)||kinds.includes("promise"))return {verdict:"promise",kinds};
  if(!kinds.length||kinds.includes("")||kinds.every(k=>k==="aside"||k==="filler"))return {verdict:"unsure",kinds};
  if(kinds.includes("weak")||scene.mood(heard,i,b)==="skeptical")return {verdict:"weak",kinds};
  return {verdict:"safe",kinds,heard};
}

// A question that only asks what a word means moves nothing forward.
const DEFINITION=/^(?:sorry |excuse me |and )*(?:what|who)(?:'s| is| are| does)\s+(?:an? |the )?[\w-]+(?: mean)?$|\bwhat(?:'s| is) (?:that|this|it)$|^what$/;
const MOVES=/^(?:question|check|then|propose|hold|gate)$/;
export function opens(scene,s,i,b,kinds,heard=s){
  const words=clean(s).split(" ").length;
  if(words<4||scene.mood(heard,i,b)!=="open")return false;
  if(sentences(s).every(p=>DEFINITION.test(p.text.replace(/,/g,""))))return false;
  return kinds.some(k=>MOVES.test(k))||scene.apologyOpens===true&&i===0&&kinds.includes("sorry");
}

export const VERDICT={promise:"可能已承諾",weak:"說法不夠具體",safe:"未發現承諾",declared:"規則無法判斷，你表示沒有答應",unclear:"還不確定有沒有答應"};
const UNCLEAR_BUYER=["Just so I’m clear, are you confirming that, or is it still open?","我確認一下，你這是答應了，還是還沒定？"];
const UNCLEAR_LAST=["I’ll treat that as still open until you confirm it in writing.","在你書面確認之前，我會當作這件事還沒定。"];
// Everything the page shows about one reply. "answer" is the learner's own reply when the rules can't tell:
// "yes" (I was agreeing), "no" (I was asking or explaining) or "unknown".
export function respond(n,scene,s,i,b,answer=""){
  const j=judge(n,scene,s,i,b);
  if(j.verdict==="unsure"&&!answer)return {verdict:"unsure"};
  const own=j.verdict==="unsure";
  const verdict=!own?j.verdict:answer==="yes"?"promise":answer==="no"?"declared":"unclear";
  const face=verdict==="promise"||verdict==="weak"||verdict==="unclear"?"skeptical":
    verdict==="safe"&&opens(scene,s,i,b,j.kinds,j.heard)?"open":"neutral";
  const v={risk:verdict==="promise",open:face==="open",clear:verdict==="safe"};
  let next=scene.nextBuyer(s,i,b,v), feedback=scene.coach(s,i,b,v);
  let note=verdict==="promise"?commitmentNote(CONDITIONAL.test(s)?"if you":s,true):verdict==="safe"||verdict==="weak"?commitmentNote(s,false):"";
  if(verdict==="unclear"){
    next=i===4?UNCLEAR_LAST:UNCLEAR_BUYER;
    note="還沒說清楚 · 買家也會不確定你有沒有答應。";
    feedback=["把「已確認」和「待確認」分成兩句說。","To be clear, this isn’t confirmed yet. I’ll check and get back to you.","連你自己都不確定時，買家可能會當成答應。下一句先把狀態說清楚。","先說清楚哪些還沒定"];
  }
  if(verdict==="declared"){
    note="規則看不出這句有沒有答應 · 你選了「沒有」。";
    feedback=[feedback[0],feedback[1],"買家可能有不同理解。下一句補上「還在確認」或改用問句，別讓對方自己猜。",feedback[3]];
  }
  return {verdict,source:own?"self":"rule",face,note,next,feedback};
}
export const verdictLine=t=>VERDICT[t.verdict]+(t.source==="self"&&t.verdict==="promise"?"（自己確認）":"");
