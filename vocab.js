// High-frequency GRE vocabulary: "word|definition|meaning group". Used by the MCP vocab trainer and build-md.js.
const GRE_VOCAB = `
lucid|clear and easy to understand|clear
perspicuous|expressed clearly; lucid|clear
pellucid|transparently clear in style or meaning|clear
cogent|clear, logical, and convincing|clear
abstruse|difficult to understand; obscure|obscure
recondite|little known; requiring specialized knowledge|obscure
arcane|understood by few; mysterious|obscure
esoteric|intended for or understood by a small specialized group|obscure
opaque|hard to understand; not transparent|obscure
laud|praise highly|praise
extol|praise enthusiastically|praise
encomium|a speech or piece of writing that praises|praise
panegyric|a public speech or text in praise of someone|praise
castigate|reprimand severely|criticize
excoriate|criticize very harshly|criticize
censure|express strong formal disapproval|criticize
berate|scold angrily and at length|criticize
upbraid|scold or reproach|criticize
disparage|speak of as having little worth; belittle|criticize
deride|express contempt for; ridicule|criticize
diffident|shy; lacking self-confidence|reserved
reticent|not revealing one's thoughts readily|reserved
taciturn|habitually saying little|reserved
laconic|using very few words|concise
circumspect|cautious; unwilling to take risks|reserved
incisive|intelligently analytical and sharp|bold
trenchant|vigorous and incisive; cutting|bold
audacious|showing a willingness to take bold risks|bold
intrepid|fearless; adventurous|bold
equivocal|open to more than one interpretation; ambiguous|evasive
equivocate|use ambiguous language to avoid committing oneself|evasive
prevaricate|speak evasively; avoid the truth|evasive
oblique|not explicit; indirect|evasive
obdurate|stubbornly refusing to change|stubborn
intransigent|unwilling to change one's views|stubborn
recalcitrant|stubbornly uncooperative toward authority|stubborn
refractory|stubborn; resistant to control or treatment|stubborn
intractable|hard to control or deal with|stubborn
pliant|easily influenced; flexible|yielding
tractable|easy to control or influence|yielding
malleable|easily shaped or influenced|yielding
acquiescent|ready to accept without protest|yielding
prolix|tediously lengthy|wordy
verbose|using more words than needed|wordy
loquacious|very talkative|wordy
garrulous|excessively talkative, especially on trivial matters|wordy
terse|brief and abrupt|concise
succinct|briefly and clearly expressed|concise
pithy|concise and full of meaning|concise
mitigate|make less severe|lessen
alleviate|make suffering or a problem less severe|lessen
assuage|ease an unpleasant feeling|lessen
mollify|calm the anger or anxiety of|lessen
palliate|make less severe without removing the cause|lessen
allay|diminish or put at rest a fear or suspicion|lessen
temper|moderate or soften (secondary meaning)|lessen
exacerbate|make a problem worse|worsen
parsimonious|extremely unwilling to spend money|stingy
penurious|extremely poor; or stingy|stingy
munificent|very generous|generous
magnanimous|generous or forgiving, especially toward a rival|generous
profligate|recklessly wasteful|wasteful
ephemeral|lasting a very short time|temporary
evanescent|soon passing out of sight or existence|temporary
transient|lasting only a short time|temporary
belligerent|hostile and aggressive|hostile
bellicose|eager to fight|hostile
pugnacious|eager to argue or fight|hostile
truculent|eager to argue or fight; defiant|hostile
inimical|tending to obstruct or harm; hostile|hostile
obsequious|excessively eager to please or obey|servile
sycophantic|flattering powerful people to gain advantage|servile
unctuous|excessively flattering; oily|servile
sanctimonious|making a show of moral superiority|insincere
disingenuous|not candid; pretending to know less than one does|insincere
specious|seemingly plausible but actually wrong|insincere
banal|so lacking in originality as to be boring|trite
hackneyed|overused and therefore unoriginal|trite
pedestrian|lacking inspiration; dull (secondary meaning)|trite
prosaic|commonplace; unpoetic|trite
insipid|lacking flavor, vigor, or interest|trite
vapid|offering nothing stimulating; bland|trite
qualify|limit or modify a statement (secondary meaning)|secondary meaning
sanguine|optimistic, especially in a bad situation|secondary meaning
sap|gradually weaken (secondary meaning)|secondary meaning
wanting|lacking; deficient (secondary meaning)|secondary meaning
compromise|expose to danger or weaken (secondary meaning)|secondary meaning
stem|stop or restrict the flow of (secondary meaning)|secondary meaning
enervate|weaken; drain of energy (not 'energize')|weaken
anomaly|something that deviates from what is expected|must-know
quixotic|idealistic in an impractical way|must-know
iconoclast|one who attacks cherished beliefs|must-know
capricious|given to sudden changes of mood or behavior|must-know
inexorable|impossible to stop or prevent|must-know
ubiquitous|found everywhere|must-know
perfunctory|carried out with minimal effort or care|must-know
vindicate|clear of blame; show to be right|must-know
corroborate|confirm or give support to|must-know
belie|fail to give a true impression of; contradict|must-know
conflate|combine two distinct things into one|must-know
dogmatic|asserting opinions as undeniably true|must-know
pragmatic|dealing with things practically|must-know
`.trim().split("\n").map((l) => { const [word, def, group] = l.split("|"); return { word, def, group }; });
if (typeof module !== "undefined") module.exports = GRE_VOCAB;
