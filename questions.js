// GRE Diagnostic — original questions written in the style of the GRE General Test.
// Single source of truth for test.html (browser) and demo-test.md (generated with: node build-md.js).
const GRE_TEST = {
  title: "GRE Diagnostic Mock (Section 1 of each measure)",
  awa: {
    minutes: 30,
    prompt:
      "The best way for a society to prepare its young people for leadership is to give them real responsibility early, even at the risk of their failing.",
    instructions:
      "Write a response in which you discuss the extent to which you agree or disagree with the statement and explain your reasoning for the position you take. In developing and supporting your position, consider ways in which the statement might or might not hold true and explain how these considerations shape your position.",
  },
  passages: {
    birds:
      "Biologists have long known that many migratory birds orient themselves using Earth's magnetic field, but the mechanism remains disputed. One hypothesis locates the compass in iron-rich cells in the upper beak, which might act like miniature bar magnets. A second proposes that light-sensitive proteins in the retina, called cryptochromes, undergo chemical reactions whose outcome depends on the orientation of the field. The beak hypothesis suffered a setback when the supposed receptor cells were identified as immune cells with no neural connections. The retinal hypothesis, meanwhile, accounts for a puzzling observation: birds' magnetic orientation is disrupted by weak radio-frequency noise, far too weak to affect an iron particle yet theoretically capable of disturbing the delicate quantum states that cryptochrome reactions are thought to involve. Still, its proponents concede that no one has yet traced a cryptochrome signal to the brain regions that process direction.",
    press:
      "It is often claimed that the spread of the printing press in fifteenth-century Europe produced an immediate surge in literacy. The evidence for this view is thinner than its popularity would suggest. Early printers concentrated overwhelmingly on Latin religious and legal texts, works whose readers (clergy, lawyers, scholars) were already literate. Moreover, printed books remained expensive for decades; a modest volume might cost a laborer several weeks' wages. Literacy rates did rise substantially, but chiefly in the sixteenth and seventeenth centuries, a lag suggesting that the press was less a trigger than an enabling condition, its effects realized only once vernacular publishing, cheaper paper, and the Protestant emphasis on reading scripture created demand among ordinary people.",
    lights:
      "After the city replaced the sodium streetlights in its Eastside district with brighter LED fixtures, reported nighttime burglaries in Eastside fell by 20 percent over the following year. City officials conclude that the brighter lighting deterred burglars, and they plan to install LED fixtures citywide.",
  },
  sections: [
    {
      id: "V1",
      name: "Verbal Reasoning — Section 1",
      minutes: 18,
      questions: [
        {
          type: "tc", diff: "easy",
          prompt: "Although the senator was renowned for her _____ in debate, her memoir is surprisingly hesitant, its arguments hedged with qualifications at every turn.",
          blanks: [["diffidence", "incisiveness", "equivocation", "reticence", "lethargy"]],
          answer: ["incisiveness"],
          explain: "Signal 'Although' sets up a contrast with 'hesitant… hedged'. So the blank means decisive/sharp → incisiveness. Diffidence, equivocation and reticence all AGREE with 'hesitant' — the classic reversed-signal trap.",
        },
        {
          type: "tc", diff: "medium",
          prompt: "The committee's report, far from settling the controversy, proved so _____ that both factions cited it as vindication of their opposing positions.",
          blanks: [["ambiguous", "partisan", "conclusive", "belated", "exhaustive"]],
          answer: ["ambiguous"],
          explain: "A document both opposing sides can cite must be open to two readings → ambiguous. 'Partisan' would favor ONE side; 'conclusive' would settle it, contradicting 'far from settling'.",
        },
        {
          type: "tc", diff: "medium",
          prompt: "Critics who dismiss the novelist's late work as (i)_____ overlook how deliberately she pared down her prose; what reads at first as poverty of invention is in fact a hard-won (ii)_____.",
          blanks: [["derivative", "threadbare", "extravagant"], ["economy", "exuberance", "obscurity"]],
          answer: ["threadbare", "economy"],
          explain: "'Poverty of invention' is the critics' view → threadbare (thin, worn). The author reframes that sparseness positively: a deliberate 'pared down' style = economy. 'Derivative' (copied) isn't about sparseness; 'exuberance' is the opposite of pared down.",
        },
        {
          type: "tc", diff: "hard",
          prompt: "For decades, historians treated the guild records as (i)_____ sources, assuming that merchants had little reason to misstate their dealings. Recent scholarship has (ii)_____ this confidence, showing that members routinely understated their profits to avoid levies, an insight that renders many earlier estimates of medieval prosperity (iii)_____.",
          blanks: [["unimpeachable", "fragmentary", "partisan"], ["bolstered", "undermined", "codified"], ["unduly modest", "wildly exaggerated", "essentially definitive"]],
          answer: ["unimpeachable", "undermined", "unduly modest"],
          explain: "'Assuming merchants had little reason to misstate' → historians trusted them completely: unimpeachable. Showing they understated profits attacks that trust: undermined. If profits were understated, estimates built on those records are too LOW: unduly modest. 'Wildly exaggerated' is the trap for readers who track 'wrong' but not the direction of the error.",
        },
        {
          type: "mc", diff: "medium", passage: "birds",
          prompt: "The primary purpose of the passage is to",
          choices: [
            "argue that the beak hypothesis has been conclusively refuted and the retinal hypothesis confirmed",
            "describe two competing explanations for a phenomenon and assess evidence bearing on each",
            "explain why weak radio-frequency noise disrupts the orientation of migratory birds",
            "criticize biologists for neglecting the neural pathways involved in navigation",
            "trace the history of the discovery that birds sense magnetic fields",
          ],
          answer: [1],
          explain: "The passage lays out two hypotheses and weighs evidence for each (setback for beak; support plus a caveat for retina). (A) is too strong — 'conclusively', 'confirmed' clash with the final concession. (C) is a detail, not the purpose.",
        },
        {
          type: "multi", diff: "hard", passage: "birds", selectAll: true,
          prompt: "The passage suggests which of the following about weak radio-frequency noise? (Select ALL that apply.)",
          choices: [
            "It would be unlikely to disrupt orientation if birds relied solely on iron-based receptors.",
            "Its interference with cryptochrome signals has been directly traced to direction-processing brain regions.",
            "Its observed effect on birds is consistent with the retinal hypothesis.",
          ],
          answer: [0, 2],
          explain: "The noise is 'far too weak to affect an iron particle' → (A) supported. The retinal hypothesis 'accounts for' the observation → (C). (B) contradicts the last sentence: no one has traced such a signal to the brain.",
        },
        {
          type: "multi", diff: "easy", exactly: 2,
          prompt: "The new manager's _____ style (she rarely issued directives and preferred to let teams set their own priorities) puzzled employees accustomed to her predecessor's micromanagement. (Select exactly TWO.)",
          choices: ["laissez-faire", "hands-off", "autocratic", "meticulous", "officious", "abrasive"],
          answer: [0, 1],
          explain: "The parenthetical defines the blank: minimal intervention → laissez-faire and hands-off. Autocratic/officious describe the micromanaging predecessor — the opposite.",
        },
        {
          type: "multi", diff: "medium", exactly: 2,
          prompt: "Though the scientist's early papers were greeted with _____ by her contemporaries, later readers recognized that their seemingly wild conjectures anticipated much of modern genetics. (Select exactly TWO.)",
          choices: ["derision", "scorn", "acclaim", "indifference", "curiosity", "enthusiasm"],
          answer: [0, 1],
          explain: "'Though… later readers recognized' and 'seemingly wild' → contemporaries reacted negatively: derision, scorn. 'Indifference' fits loosely but has no synonym partner — a lone fit never makes an SE pair. Acclaim/enthusiasm are a synonym pair that reverses the logic.",
        },
        {
          type: "mc", diff: "medium", passage: "press",
          prompt: "The author's attitude toward the view that the printing press produced an immediate surge in literacy is best described as",
          choices: ["unqualified endorsement", "skeptical qualification", "outright dismissal of the press's importance", "detached indifference", "nostalgic admiration"],
          answer: [1],
          explain: "The author doubts the 'immediate' surge but still grants the press a role as an 'enabling condition' → skeptical qualification. (C) overstates: the author never says the press didn't matter.",
        },
        {
          type: "mc", diff: "hard", passage: "press",
          prompt: "Which of the following, if true, would most seriously weaken the author's argument?",
          choices: [
            "Some fifteenth-century printers produced inexpensive vernacular almanacs that sold in large numbers to farmers and artisans with no formal schooling.",
            "The price of paper fell sharply during the sixteenth century.",
            "Many fifteenth-century clergy could read Latin fluently.",
            "Protestant reformers encouraged ordinary believers to read scripture.",
            "Hand-copied manuscripts had been even more expensive than early printed books.",
          ],
          answer: [0],
          explain: "The argument rests on early print being Latin, costly, and aimed at the already literate. Cheap vernacular best-sellers for unschooled buyers in the 1400s attack all three premises. (B), (C), (D) support the author. (E) is relative — printed books can still be costly.",
        },
        {
          type: "multi", diff: "medium", exactly: 2,
          prompt: "The professor's lectures were so _____ that even students with no background in the subject could follow her arguments with ease. (Select exactly TWO.)",
          choices: ["lucid", "perspicuous", "recondite", "abstruse", "prolix", "cursory"],
          answer: [0, 1],
          explain: "Easy to follow → clear: lucid, perspicuous. Recondite/abstruse are a synonym pair meaning obscure — the trap pair that reverses the meaning.",
        },
        {
          type: "mc", diff: "medium", passage: "lights",
          prompt: "Which of the following, if true, most seriously undermines the officials' conclusion?",
          choices: [
            "LED fixtures consume less electricity than sodium lights.",
            "During the same year, reported nighttime burglaries fell by roughly 20 percent in city districts where the lighting was not changed.",
            "Some Eastside residents complained that the new lights were unpleasantly harsh.",
            "Nighttime burglaries in Eastside had been rising in each of the three years before the replacement.",
            "Police patrols in Eastside were not increased during the year after the replacement.",
          ],
          answer: [1],
          explain: "Causal conclusion → look for an alternative explanation. If unchanged districts saw the same drop, something city-wide (not the lights) explains it. (E) strengthens by ruling out one alternative cause; (A) and (C) are irrelevant to burglary.",
        },
      ],
    },
    {
      id: "Q1",
      name: "Quantitative Reasoning — Section 1",
      minutes: 21,
      questions: [
        {
          type: "qc", diff: "easy", info: "x > 0", qa: "(x + 1)²", qb: "x² + 1",
          answer: [0],
          explain: "Expand: x² + 2x + 1 vs x² + 1. Subtract x² + 1 from both: 2x vs 0. Since x > 0, Quantity A is greater.",
        },
        {
          type: "qc", diff: "medium", info: "", qa: "The number of positive divisors of 36", qb: "The number of positive divisors of 40",
          answer: [0],
          explain: "36 = 2²·3² → (2+1)(2+1) = 9 divisors. 40 = 2³·5 → (3+1)(1+1) = 8. A is greater. (Both are fixed numbers, so (D) was never possible.)",
        },
        {
          type: "qc", diff: "medium", info: "x² = 16", qa: "x", qb: "3",
          answer: [3],
          explain: "x = 4 or x = −4. 4 > 3 but −4 < 3 → cannot be determined. Forgetting the negative root is the trap.",
        },
        {
          type: "qc", diff: "hard", info: "A circle has circumference 10π. A square is inscribed in the circle.", qa: "The area of the circle", qb: "π/2 times the area of the square",
          answer: [2],
          explain: "Radius 5 → circle area 25π. The square's diagonal is the diameter, 10, so its area = d²/2 = 50. π/2 × 50 = 25π. Equal.",
        },
        {
          type: "mc", diff: "easy",
          prompt: "A store raises the price of a jacket by 20 percent and later lowers the new price by 20 percent. The final price is what percent of the original price?",
          choices: ["90%", "94%", "96%", "100%", "104%"],
          answer: [2],
          explain: "1.20 × 0.80 = 0.96 → 96%. The second 20% is taken off a larger base, so you don't get back to 100%.",
        },
        {
          type: "mc", diff: "medium",
          prompt: "If 3ˣ · 9ˣ⁺¹ = 27⁴, what is the value of x?",
          choices: ["2", "3", "10/3", "4", "14/3"],
          answer: [2],
          explain: "Rewrite with base 3: 3ˣ · 3²ˣ⁺² = 3³ˣ⁺² and 27⁴ = 3¹². So 3x + 2 = 12 → x = 10/3.",
        },
        {
          type: "numeric", diff: "easy",
          prompt: "The average (arithmetic mean) of five numbers is 18. When one number is removed, the average of the remaining four numbers is 16. What number was removed?",
          answer: 26,
          explain: "Work with sums: 5 × 18 = 90, 4 × 16 = 64. Removed number = 90 − 64 = 26.",
        },
        {
          type: "mc", diff: "medium",
          prompt: "A bag contains 4 red marbles and 6 blue marbles. Two marbles are drawn at random without replacement. What is the probability that both marbles are the same color?",
          choices: ["2/5", "7/15", "1/2", "8/15", "13/25"],
          answer: [1],
          explain: "P(RR) = 4/10 × 3/9 = 12/90. P(BB) = 6/10 × 5/9 = 30/90. Sum = 42/90 = 7/15. (13/25 is the with-replacement trap: 16/100 + 36/100 = 52/100.)",
        },
        {
          type: "multi", diff: "hard", selectAll: true,
          prompt: "x is an integer divisible by 4, and |x − 3| < 5. Which of the following could be the value of x? (Select ALL that apply.)",
          choices: ["−4", "0", "4", "8", "12"],
          answer: [1, 2],
          explain: "|x − 3| < 5 → −2 < x < 8 (strict). Multiples of 4 in that range: 0 and 4. 8 fails the strict inequality; 0 is divisible by 4 — both are common traps.",
        },
        {
          type: "numeric", diff: "medium",
          prompt: "A train travels 240 kilometers at 60 kilometers per hour and returns along the same route at 40 kilometers per hour. What is the average speed, in kilometers per hour, for the entire round trip?",
          answer: 48,
          explain: "Average speed = total distance / total time = 480 / (4 + 6) = 48. Averaging the speeds (50) is the trap.",
        },
        {
          type: "mc", diff: "easy", data: "revenue",
          prompt: "By what percent did the company's revenue increase from 2023 to 2024?",
          choices: ["8%", "12%", "18%", "20%", "27%"],
          answer: [3],
          explain: "(162 − 135) / 135 = 27 / 135 = 0.20 → 20%. 27% is the trap: the change in $ millions, not percent.",
        },
        {
          type: "mc", diff: "medium", data: "revenue",
          prompt: "For which year was the percent change in revenue from the previous year greatest in magnitude?",
          choices: ["2022", "2023", "2024", "Two of the years are tied", "It cannot be determined from the information given"],
          answer: [0],
          explain: "2022: +30/120 = +25%. 2023: −15/150 = −10%. 2024: +27/135 = +20%. Greatest magnitude: 2022. Always divide by the PREVIOUS year's value — that is the base.",
        },
      ],
    },
  ],
  data: {
    revenue: {
      caption: "Annual revenue of Company X (in millions of dollars)",
      rows: [["2021", "120"], ["2022", "150"], ["2023", "135"], ["2024", "162"]],
    },
  },
};
if (typeof module !== "undefined") module.exports = GRE_TEST;
