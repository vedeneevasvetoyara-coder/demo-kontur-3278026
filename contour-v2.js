const form = document.querySelector('form');
form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[role="status"]').textContent = 'Пример запроса заполнен. Данные не отправлены.';
});

const diagram = document.querySelector('.build-diagram');
if (diagram) {
  const canvas = diagram.querySelector('canvas');
  const context = canvas.getContext('2d');
  const stageButtons = [...diagram.querySelectorAll('[data-stage]')];
  const play = diagram.querySelector('[data-build-play]');
  const description = diagram.querySelector('[data-stage-description]');
  const notes = [
    'Фундамент принимает нагрузку дома и передаёт её грунту.',
    'На основании собирают стены и оставляют проёмы под окна и двери.',
    'Кровля закрывает коробку и отводит осадки.',
    'Устанавливают окна и двери, затем выполняют фасадные работы.'
  ];
  let stage = 0;
  let timer;
  let animation;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function polygon(points, fill, stroke='#4c5e53') {
    context.beginPath();
    points.forEach(([x,y], index) => (index ? context.lineTo(x,y) : context.moveTo(x,y)));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.strokeStyle = stroke;
    context.lineWidth = 2;
    context.stroke();
  }

  function layer(index, visible, opacity, draw) {
    if (index > visible) return;
    context.save();
    if (index === visible) {
      context.globalAlpha = opacity;
      context.translate(0, (1-opacity)*15);
    }
    draw();
    context.restore();
  }

  function draw(visible, opacity=1) {
    context.clearRect(0,0,720,370); context.save(); context.translate(0,12);
    polygon([[86,286],[380,345],[647,239],[354,185]],'#dce2d0','#c8cfbb');
    layer(0,visible,opacity,()=>{
      polygon([[154,256],[383,301],[572,222],[348,178]],'#e6deca');
      polygon([[154,256],[383,301],[383,319],[154,274]],'#a4a795');
      polygon([[383,301],[572,222],[572,240],[383,319]],'#818e80');
    });
    layer(1,visible,opacity,()=>{
      polygon([[177,252],[379,292],[379,169],[177,129]],'#c99f71');
      polygon([[379,292],[550,220],[550,97],[379,169]],'#aa7d56');
      polygon([[177,129],[274,67],[379,169]],'#dec1a0');
      polygon([[209,206],[263,217],[263,174],[209,163]],'#46514b');
      polygon([[300,277],[342,285],[342,211],[300,202]],'#46514b');
      polygon([[427,207],[499,178],[499,133],[427,162]],'#46514b');
    });
    layer(2,visible,opacity,()=>{
      polygon([[155,132],[274,50],[445,-7],[326,60]],'#50665b');
      polygon([[274,50],[445,-7],[569,97],[392,178]],'#354941');
    });
    layer(3,visible,opacity,()=>{
      polygon([[213,202],[259,211],[259,179],[213,170]],'#9db4b1');
      polygon([[304,274],[338,281],[338,216],[304,209]],'#6f886d');
      polygon([[432,199],[494,174],[494,140],[432,165]],'#a7bab1');
      polygon([[264,281],[367,302],[406,286],[304,266]],'#ba9a73','#927755');
    });
    context.restore();
  }

  function select(next, animate=true) {
    stage = next;
    diagram.dataset.buildStage = String(next);
    stageButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===next)));
    description.textContent = notes[next];
    canvas.setAttribute('aria-label','Схема дома. Этап: '+stageButtons[next].textContent);
    cancelAnimationFrame(animation);
    if (!animate || reducedMotion.matches) {
      draw(next);
      return;
    }
    const start = performance.now();
    function frame(now) {
      const progress = Math.min(1,(now-start)/430);
      draw(next,progress);
      if (progress < 1) animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = 'Показать этапы подряд';
  }
  stageButtons.forEach((button,index)=>button.addEventListener('click',()=>{stop();select(index)}));
  play.addEventListener('click',()=>{
    if (timer !== undefined) { stop(); return; }
    select(0,false);
    play.textContent = 'Остановить показ';
    timer = setInterval(()=>{
      if (stage === notes.length-1) { stop(); return; }
      select(stage+1);
    },1350);
  });
  select(0,false);
}
