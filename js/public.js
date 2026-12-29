/* public.js — small helpers for the public + demo pages */
document.addEventListener("DOMContentLoaded", () => {
  const y = document.getElementById("yr");
  if(y) y.textContent = new Date().getFullYear();
  const t = document.getElementById("nt"), nav = document.getElementById("nav");
  if(t && nav) t.addEventListener("click", () => nav.classList.toggle("open"));

  /* Contact form — saves into the demo data as a Contact Message */
  const cf = document.getElementById("cf");
  if(cf){
    cf.addEventListener("submit", e => {
      e.preventDefault();
      const v = id => document.getElementById(id).value.trim();
      let ok = true;
      const set = (id, msg) => { document.getElementById("e-" + id).textContent = msg; if(msg) ok = false; };
      set("n", v("n") ? "" : "Name is required.");
      set("e", /^\S+@\S+\.\S+$/.test(v("e")) ? "" : "Enter a valid email.");
      set("s", v("s") ? "" : "Subject is required.");
      set("m", v("m") ? "" : "Message is required.");
      if(!ok) return;
      DB.create("contactMessages", { name:v("n"), email:v("e"), subject:v("s"), message:v("m"), status:"new" });
      cf.reset();
      const p = document.createElement("p");
      p.className = "notice"; p.style.background = "#e7f2ec"; p.style.borderColor = "#1d6b46";
      p.textContent = "Thank you — your message was saved to the demo data. Open the app → Contact Messages to see it.";
      cf.appendChild(p);
    });
  }
});