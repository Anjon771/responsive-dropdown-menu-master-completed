// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Each layer drops, bounces and makes the stack squash a little
  const dl = [...document.querySelectorAll(".dl")], bo = (t) => (t < 0.6 ? (t / 0.6) ** 2 : 1 - Math.sin(((t - 0.6) / 0.4) * Math.PI) * 0.07);
  function scene(p) {
    let sq = 0; dl.forEach((g, i) => { const a = 0.02 + i * 0.078, t = part(p, a, a + 0.09); g.setAttribute("transform", `translate(0 ${(bo(t) - 1) * 620}) rotate(${(1 - Math.min(1, t * 1.7)) * (i % 2 ? 14 : -14)})`); g.style.opacity = t > 0 ? 1 : 0; const s = part(p, a + 0.052, a + 0.09); if (s > 0 && s < 1) sq = Math.sin(s * Math.PI); });
    $("sq").setAttribute("transform", `translate(300 512) scale(${1 + sq * 0.05} ${1 - sq * 0.09}) translate(-300 -512)`); const f = part(p, 0.68, 0.74); $("fl").setAttribute("transform", `translate(0 ${(1 - f) * -300})`); $("fl").style.opacity = f;
    const b = part(p, 0.81, 0.84); $("bi").style.opacity = b; $("cr").style.opacity = b; $("bg").setAttribute("transform", `rotate(${Math.sin(part(p, 0.79, 0.88) * Math.PI) * -5} 200 520)`);
  }
  const AT = [0, 0.24, 0.56, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
