"use strict";
const el = id => document.getElementById(id);
const format = n => new Intl.NumberFormat("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
el("evaluate-capacity").addEventListener("click",()=>{
  const choice = +el("capacity").value;
  const diff = +(choice-238).toFixed(2);
  const isSurplus=diff>=0;
  const cost=Math.abs(diff)*(isSurplus?45:220);
  const out=el("capacity-feedback");
  out.innerHTML="<strong>"+(isSurplus?"Surplus":"Deficit")+": "+format(Math.abs(diff))+" MWh</strong><br>Realized cost: <strong>"+format(cost)+" MXN</strong><br>"+(isSurplus?"Unused capacity incurs the lower hypothetical unit cost.":"The forecast underestimates observed demand, resulting in a higher-cost shortfall.")+" One observed day is not enough to determine the best prospective policy.";
  out.hidden=false;
});
el("capacity").addEventListener("change",()=>el("capacity-feedback").hidden=true);

const sequenceQuestions=[
  {q:"3, 6, 12, … What is the next term?",options:["15","18","24","36"],answer:2,hint:"Divide successive terms to find the common ratio.",explain:"Each term is twice the previous term, so 12 × 2 = 24."},
  {q:"The first term is 5 and the common ratio is 3. Find the third term.",options:["15","30","45","135"],answer:2,hint:"Multiply the first term by the common ratio twice.",explain:"The terms are 5, 15, 45."},
  {q:"2, ___, 18 form a geometric sequence with a positive ratio. Find the missing term.",options:["6","9","10","12"],answer:0,hint:"The missing term is the positive square root of 2 × 18.",explain:"The common ratio is 3: 2, 6, 18."},
  {q:"Find the fifth term of a geometric sequence with first term 4 and common ratio −2.",options:["−64","32","−32","64"],answer:3,hint:"Use aₙ = a₁rⁿ⁻¹; the exponent is 4.",explain:"4 × (−2)⁴ = 64."},
  {q:"The second term is 12 and the fourth term is 108. If the common ratio is positive, what is it?",options:["2","3","6","9"],answer:1,hint:"108 / 12 = r². Take the positive square root.",explain:"r² = 9, so r = 3."}
];
const algebraQuestions=[
 {q:"Simplify: 5x + 3x",options:["8x","8x²","15x","2x"],answer:0,hint:"Add the coefficients of terms with the same variable part.",explain:"5x + 3x = (5 + 3)x = 8x."},
 {q:"Simplify: 9a − 4a + 2",options:["5a + 2","7a","5a² + 2","13a + 2"],answer:0,hint:"Combine the a terms; the constant stays separate.",explain:"9a − 4a = 5a, and the constant +2 remains."},
 {q:"Which two terms are like terms?",options:["3x and 3y","5x² and −2x²","x and x²","7 and 7x"],answer:1,hint:"Look for the same variable raised to the same power.",explain:"5x² and −2x² have the same variable part, x²."},
 {q:"Simplify: −3x + 8 + 7x − 5",options:["4x + 3","−10x + 3","4x + 13","10x − 3"],answer:0,hint:"Combine the x terms and the constants separately.",explain:"−3x + 7x = 4x; 8 − 5 = 3."},
 {q:"Simplify: 3(2x − 4) − x + 7",options:["5x − 5","5x + 3","6x − 5","9x − 5"],answer:0,hint:"Distribute 3 to both terms in parentheses before combining.",explain:"6x − 12 − x + 7 = 5x − 5."}
];
let questions=sequenceQuestions;
let round=0,score=0,assisted=false,solved=false;
function setFeedback(id,message,retry=false){const box=el(id);box.textContent=message;box.hidden=false;box.classList.toggle("retry",retry);}
function renderGame(){
  const q=questions[round];
  solved=false;assisted=false;
  el("game-progress").textContent="Challenge "+(round+1)+" of "+questions.length;
  el("game-score").textContent=score+" points";
  el("game-fill").style.width=(round/questions.length*100)+"%";
  el("game-question").textContent=q.q;el("game-options").replaceChildren();
  el("game-feedback").hidden=true;el("hint-button").hidden=false;el("next-question").hidden=true;el("reset-game").hidden=true;
  q.options.forEach((option,i)=>{
    const b=document.createElement("button"); b.type="button";b.className="option";b.textContent=option;
    b.addEventListener("click",()=>{
      if(solved)return;
      if(i===q.answer){
        solved=true;score+=assisted?5:10;
        b.classList.add("correct");el("game-score").textContent=score+" points";
        [...el("game-options").children].forEach(x=>x.disabled=true);
        el("game-fill").style.width=((round+1)/questions.length*100)+"%";
        setFeedback("game-feedback","Correct! "+q.explain+" +"+(assisted?5:10)+" points.");
        el("hint-button").hidden=true;el("next-question").hidden=false;
        el("next-question").textContent=round===questions.length-1?"See results":"Next challenge";
      }else{
        assisted=true;b.classList.add("incorrect");b.disabled=true;
        setFeedback("game-feedback","Not quite. "+q.hint+" Try another answer.",true);
      }
    });
    el("game-options").appendChild(b);
  });
}
el("hint-button").addEventListener("click",()=>{if(!solved){assisted=true;setFeedback("game-feedback",questions[round].hint,true);el("hint-button").hidden=true;}});
el("next-question").addEventListener("click",()=>{
  if(!solved)return;
  if(round<questions.length-1){round++;renderGame();el("game-question").setAttribute("tabindex","-1");el("game-question").focus();}
  else{el("game-progress").textContent="Completed";el("game-question").textContent="Great work — you completed all five challenges.";el("game-options").replaceChildren();setFeedback("game-feedback","Final score: "+score+" / 50. Review the hints and replay the practice to improve fluency.");el("next-question").hidden=true;el("reset-game").hidden=false;}
});
el("reset-game").addEventListener("click",()=>{round=0;score=0;renderGame();});
el("game-mode").addEventListener("change",()=>{questions=el("game-mode").value==="algebra"?algebraQuestions:sequenceQuestions;round=0;score=0;renderGame();});
renderGame();
const scenario=[
  {text:"Ask what has changed and what the customer hopes to update.",correct:true,feedback:"Correct. An open-ended question identifies the need before selecting a process. Confirm your understanding and follow approved organizational procedures."},
  {text:"Assume they only need to change their address and start immediately.",correct:false,feedback:"This assumes the customer's need and could miss important context. Ask a clarifying question before choosing the next step."},
  {text:"List every account-change procedure before asking any questions.",correct:false,feedback:"A long list may overload the customer. First clarify their objective, then provide relevant guidance."}
];
function renderScenario(){
  el("scenario-options").replaceChildren();el("scenario-feedback").hidden=true;el("scenario-reset").hidden=true;
  scenario.forEach(s=>{
    const b=document.createElement("button");b.className="option";b.type="button";b.textContent=s.text;
    b.addEventListener("click",()=>{
      [...el("scenario-options").children].forEach(x=>x.disabled=true);b.classList.add(s.correct?"correct":"incorrect");
      setFeedback("scenario-feedback",s.feedback,!s.correct);el("scenario-reset").hidden=false;
    });
    el("scenario-options").append(b);
  });
}
el("scenario-reset").addEventListener("click",renderScenario);
renderScenario();
