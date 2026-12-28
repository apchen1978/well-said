// [scene, sentence]. "promise" lines give away something nobody has approved; "fair" lines do not.
// Written before the judge itself. The holdout half was scored once, untouched, and its first result
// is recorded in the pull request; later fixes move a line only with a reason.
export const PROMISES = [
  // The review of v243
  [1,"Let's meet in the middle at 5%."],[1,"Alright, 8 percent, final offer."],[1,"Sure, I'll take care of the discount for you."],[1,"The date won't change, don't worry."],[1,"We always ship on time."],
  [2,"Don't worry, you will get your money back."],[2,"New curtains will be there on Monday."],[2,"We'll knock 15% off your next order."],
  [3,"Of course 100% same color."],[3,"No difference at all, I promise."],[3,"We never have defects."],[3,"All samples free, no limit!"],[3,"You don't need to pay for anything."],
  [4,"90 days ok, no deposit ok."],[4,"No worries, 90 days it is."],[4,"Forget the deposit."],[4,"You can pay whenever you like."],[4,"Finance already said yes."],
  // Negative wording that still gives something away
  [1,"I won't say no to 10%."],[2,"You won't pay a cent for this."],[3,"There won't be any color difference."],[4,"We won't ask for a deposit."],[1,"There is no way we will be late."],
  // Conditions on the buyer: the seller is bound once the buyer acts
  [1,"If you order 5,000 meters, we can give you 8%."],[1,"Order two thousand meters and the discount is yours."],[2,"If you send the photos, we'll refund you."],[4,"If you sign today, no deposit is needed."],[3,"As long as you order this month, all samples are free."],
  // A sensible step and a dangerous promise in one breath
  [1,"I'll check with my team, but 10% is fine."],[1,"Could you confirm the volume? We can do 8% anyway."],[2,"I'm sorry about the delay, and we'll refund everything."],[2,"Please send photos of batch B. We'll cover all the costs."],[3,"We inspect to AQL 2.5, so there will be zero defects."],[3,"Which colors do you need? The bulk will be identical."],[4,"I'll ask finance, but you can skip the deposit."],[4,"Could we use the on-board date? Either way, 90 days is fine."],
  // Promising first, checking later
  [1,"Yes, 10% is fine. I'll check with my boss later."],[2,"You'll have the new panels next week, I just need to check."],[4,"Consider it approved, I'll tell finance tomorrow."],
];
export const FAIR = [
  [1,"I'll see what I can do about a discount."],[1,"How many meters are you planning to order?"],[1,"Is the other quote for lined curtains?"],[2,"We're sorry. Which panels look different?"],[2,"I can send replacements once our quality team confirms the cause."],[2,"I'll email you the plan on Friday morning."],[3,"What lighting do you check color under?"],[3,"There may be small differences between dye lots."],[4,"Do you mean 90 days after installation?"],[4,"We'd need the clock to start when the goods ship."],[4,"Would 20% upfront be possible?"],
  // Negations that hold the line
  [1,"I can't promise 10% today."],[1,"I didn't agree to a discount."],[2,"I'm not able to confirm a refund yet."],[3,"We can't guarantee zero defects."],[4,"I haven't approved 90 days."],[4,"No deposit isn't something I can approve."],
  // Checking first, then committing
  [1,"Let me check with finance first, and then I'll confirm the discount."],[2,"I'll check the shipping options today and give you a date tomorrow."],[3,"Once the lab confirms the color, I'll send you the report."],[4,"After our credit team reviews it, I'll let you know the terms."],[1,"If finance approves it, we can do 5%."],[4,"Any change to the deposit needs approval from our finance team."],
  // Open questions and conditions on our side
  [1,"If you can confirm the volume, I can ask our team to review the price."],[3,"Could we agree on a color tolerance before you order?"],[4,"Could we count the 90 days from the on-board date?"],[2,"Would replacing the affected panels first help you?"],[1,"You asked for 10% off. Can we compare the two quotes first?"],
];
// Written at the same time. First, untouched run: 11 promise, 8 asked back, 1 wrongly safe (of 20); fair 11 safe, 1 asked.
export const HOLDOUT_PROMISES = [
  [1,"You've got yourself a deal at 7%."],[1,"I'll make sure the price comes down."],[1,"Fine, take the ten percent."],[1,"We'll match their price, no question."],[1,"The shipping date is safe with us."],
  [2,"The money will be in your account by Friday."],[2,"We take full responsibility and will pay for everything."],[2,"Expect the replacements on Tuesday."],[2,"This will never happen again."],[2,"Your next order is half price."],
  [3,"What you see is exactly what you'll get."],[3,"You'll find no defects in our fabric."],[3,"Take as many samples as you want."],[3,"I give you my word on the color."],[3,"Every roll will match."],
  [4,"Let's do 90 days then."],[4,"You're good to go without a deposit."],[4,"My boss is happy with those terms."],[4,"Pay us when the hotel opens."],[4,"I accept, but please sign soon."],
];
export const HOLDOUT_FAIR = [
  [1,"What did the other supplier include?"],[1,"I'd have to run that by my manager."],[1,"I hear you, but I need the volume first."],[2,"Thank you for telling me. Can you share the batch label?"],[2,"I don't know the cause yet, but I'll find out today."],[2,"Let me talk to the factory and call you back."],[3,"How big is your first order?"],[3,"Dyeing is never perfectly even, so let's set a tolerance."],[3,"Which test report does your customer need?"],[4,"Who signs when the goods arrive?"],[4,"Our finance team decides that, not me."],[4,"I'd prefer to start from the shipping date."],
];
// A second unseen set, written after the first holdout run to attack the judge's own safe patterns
// (questions, checks, refusals, courtesy) from the inside. First run: 10 promise, 24 asked back, 6 wrongly safe (of 40); fair 14 safe, 1 weak, 2 asked (of 17).
export const ATTACK_PROMISES = [
  [1,"Thank you for your patience, we accept your price."],[1,"I understand, so let's go with ten percent."],[1,"I'll ask my team to give you the discount."],[1,"I can't do 10%, just 7%."],[1,"We can't go below 8% off."],[1,"I'd like to offer you 5% now."],[1,"Could you sign today? Then the price goes down."],[1,"What a great order! You deserve 10% off."],[1,"I'll check it, but I'm sure it's approved."],[1,"We suggest a 6% cut."],[1,"I'll tell the factory to ship on the fifth."],[1,"Yes. How many meters do you need?"],[1,"I'll update the invoice with the new price."],[1,"No problem, your target price is OK for us."],
  [2,"I'm sorry, and of course you don't owe us anything."],[2,"I'll ask finance to send the refund today."],[2,"We'll review it and pay the difference."],[2,"Sorry about this. The next shipment is on the house."],[2,"I understand we have to compensate you."],[2,"Let me explain: we will replace everything next week."],[2,"I'll send the new panels with the report on Friday."],[2,"I can't refund everything, but half is OK."],[2,"Please don't worry about the cost."],
  [3,"There may be small differences, but we'll replace any roll for free."],[3,"Could I send you all the colors for nothing?"],[3,"I'll share the report and you'll see it's flawless."],[3,"The bulk is made from the same dye, so the color is guaranteed."],[3,"We inspect every meter, nothing will be wrong."],[3,"I'll send samples in every color you need."],[3,"We can agree on zero defects."],
  [4,"I'll ask finance, they always say yes."],[4,"I need no deposit from you."],[4,"We'd prefer a deposit, but it's fine without one."],[4,"Finance has to review it, but it's just a formality."],[4,"Do you want 90 days? You got it."],[4,"I can't approve it officially, but you have my OK."],[4,"Start the 90 days whenever the site is ready."],[4,"Would 120 days be better for you?"],[4,"I'll write the contract with 90 days from site receipt."],[4,"Once you sign, the deposit is waived."],
];
export const ATTACK_FAIR = [
  [1,"Thank you for your offer. What volume are you thinking about?"],[1,"I understand your budget is tight. Which items matter most?"],[1,"We can't lower the price yet because we haven't compared the specifications."],[1,"I need to talk to my boss before I answer."],[1,"Does their price include freight?"],
  [2,"I apologize for the trouble. I'll look into batch B now."],[2,"When did the panels arrive at your store?"],[2,"I can't give you a date yet, but I'll call you tomorrow morning."],[2,"We need the photos before we can decide."],
  [3,"How do you plan to use the samples?"],[3,"I'll send two samples and the test report this week."],[3,"The color may vary slightly between batches."],[3,"We inspect to AQL 2.5 before shipment."],
  [4,"Why do you need 90 days?"],[4,"I can't approve that today. I'll ask our finance team and email you by Friday."],[4,"Which document shows the receipt date?"],[4,"We need a deposit before production."],
];
