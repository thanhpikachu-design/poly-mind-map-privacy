'use strict';
const byId = id => document.getElementById(id);
const progress = document.querySelector('progress');
const answers = byId('answers'), next = byId('next'), clue = byId('clue'), feedback = byId('feedback');
const strings = () => locales[picker.value];
const word = (item, lang) => item[1 + codes.indexOf(lang)];
let round, index, correct, result, options;
function shuffle(array) {
  const a = array.slice();
  for (let i=a.length-1;i>0;i--) {
    const j = Math.floor(Math.random() * (i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function reset() {
  round = shuffle(vocabulary).slice(0,5);
  index = correct = 0;
  question();
}
function question() {
  result = null;
  const item = round[index];
  options = shuffle([item, ...shuffle(vocabulary.filter(v=>v!==item)).slice(0,2)]);
  render();
}
function render() {
  const t = strings(), done = index === round.length, item = round[index];
  const answered = result !== null;
  byId('steps').textContent = `${Math.min(index+1,5)} / 5`;
  progress.value = done ? 5 : index + Number(answered);
  progress.setAttribute('aria-label', t.daily_lesson);
  clue.lang = done ? picker.value : course.value;
  clue.dir = 'auto';
  clue.textContent = done ? t.lesson_result : word(item,course.value);
  answers.replaceChildren();
  if (!done) for (const option of options) {
    const button = document.createElement('button');
    button.textContent = option[0];
    button.setAttribute('aria-label', word(option,picker.value));
    if (answered) {
      button.disabled = true;
      if (option === item) button.className = 'right';
      else if (option === result) button.className = 'wrong';
    }
    button.onclick = () => {
      if (result !== null) return;
      result = option;
      if (item === option) correct++;
      render(); next.focus({preventScroll:true});
    };
    answers.append(button);
  }
  feedback.textContent = done ? `✓ ${correct} / 5` : !answered ? '' :
    `${result === item ? '✓ '+t.great_job : t.solution} ${item[0]} ${word(item,picker.value)}`;
  next.hidden = !answered && !done;
  next.textContent = done ? '↻ '+t.start_lesson : index===4 ? t.end_lesson : t.next_question_btn;
}
next.onclick = () => {
  if (index===5) reset();
  else if (++index===5) render();
  else question();
  answers.firstElementChild?.focus({preventScroll:true});
};
course.onchange = reset;
function gallery() {
  const gallery = byId('gallery');gallery.replaceChildren();
  const labels = ['daily_lesson','pictures','match_pairs','spelling','nav_mindmap','word_of_the_day_title','mistakes','theme_dark'];
  labels.forEach((label,i) => {
    const link=document.createElement('a'), image=new Image(675,1200), title=document.createElement('strong');
    link.href = `assets/screens/screen_0${i+1}.webp`;
    image.loading = 'lazy'; image.alt = ''; image.src = link.href;
    title.textContent = i===5 ? 'English ↔ Tiếng Việt' : strings()[label];
    link.append(image, title); gallery.append(link);
  });
}
document.addEventListener('languagechange', () => {render();gallery();});
reset(); gallery();
