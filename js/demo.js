(function(){
  const params = new URLSearchParams(location.search);
  if (params.get("capture") === "1") document.body.classList.add("capture");

  const header = document.querySelector("header.site");
  const btn = document.querySelector(".menu-btn");
  if (btn && header){
    btn.addEventListener("click", ()=> header.classList.toggle("open"));
  }
  document.querySelectorAll("nav.pri .drop").forEach(d=>{
    const sum = d.querySelector("summary");
    if (!sum) return;
    sum.addEventListener("click", (e)=>{
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches){
        // let hover work; still allow toggle on click
      }
    });
  });

  const form = document.querySelector("form[data-demo-form]");
  if (form){
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const box = form.querySelector(".form-msg") || form.appendChild(document.createElement("p"));
      box.className = "form-msg";
      box.textContent = "แบบฟอร์มนี้เป็นตัวอย่างในเดโม ยังไม่ได้เชื่อมระบบส่งข้อความจริง";
    });
  }

  const grid = document.querySelector("[data-article-grid]");
  if (grid && window.SAM_ARTICLES){
    const tools = document.querySelector("[data-article-tools]");
    const pager = document.querySelector("[data-article-pager]");
    const perPage = 6;
    let cat = "ทั้งหมด";
    let q = "";
    let page = 1;
    const cats = window.SAM_ARTICLE_CATEGORIES || [];

    if (tools){
      const search = document.createElement("input");
      search.type = "search";
      search.placeholder = "ค้นหาชื่อบทความหรือชื่องาน";
      search.setAttribute("aria-label","ค้นหาบทความ");
      const chips = document.createElement("div");
      chips.className = "chips";
      cats.forEach(c=>{
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (c===cat?" active":"");
        b.textContent = c;
        b.setAttribute("aria-pressed", c===cat ? "true":"false");
        b.addEventListener("click", ()=>{ cat=c; page=1; render(); });
        chips.appendChild(b);
      });
      tools.appendChild(search);
      tools.appendChild(chips);
      search.addEventListener("input", ()=>{ q=search.value.trim(); page=1; render(); });
    }

    function filtered(){
      return window.SAM_ARTICLES.filter(a=>{
        const okCat = cat==="ทั้งหมด" || a.category===cat;
        const hay = (a.title+" "+a.dateTh+" "+a.category+" "+(a.excerpt||"")).toLowerCase();
        const okQ = !q || hay.includes(q.toLowerCase());
        return okCat && okQ;
      });
    }
    function render(){
      const items = filtered();
      const pages = Math.max(1, Math.ceil(items.length/perPage));
      if (page>pages) page=pages;
      const slice = items.slice((page-1)*perPage, page*perPage);
      if (!slice.length){
        grid.innerHTML = '<p class="muted">ยังไม่มีบทความในหมวดหรือคำค้นนี้ — ในเดโมนี้หมวด «ความรู้ความปลอดภัย» ยังว่างไว้ เพราะยังไม่มีบทความความรู้จากแหล่งที่ยืนยันได้</p>';
      } else {
        grid.innerHTML = slice.map(a=>`
          <article class="card">
            <div class="pic"><img src="${a.image}" alt=""></div>
            <div class="body">
              <div class="meta">${a.category} · ${a.dateTh}</div>
              <h3>${a.title}</h3>
              <p>${a.excerpt}</p>
              <a class="tag" href="article.html?id=${encodeURIComponent(a.id)}">อ่านตัวอย่าง</a>
            </div>
          </article>`).join("");
      }
      if (tools){
        tools.querySelectorAll(".chip").forEach(ch=>{
          const on = ch.textContent===cat;
          ch.classList.toggle("active", on);
          ch.setAttribute("aria-pressed", on?"true":"false");
        });
      }
      if (pager){
        pager.innerHTML = "";
        const prev=document.createElement("button"); prev.type="button"; prev.textContent="ก่อนหน้า"; prev.disabled=page<=1;
        prev.onclick=()=>{page--;render();};
        const now=document.createElement("span"); now.className="now"; now.textContent=`หน้า ${page} จาก ${pages}`;
        const next=document.createElement("button"); next.type="button"; next.textContent="ถัดไป"; next.disabled=page>=pages;
        next.onclick=()=>{page++;render();};
        pager.append(prev, now, next);
      }
    }
    render();
  }

  const detail = document.querySelector("[data-article-detail]");
  if (detail && window.SAM_ARTICLES){
    const id = new URLSearchParams(location.search).get("id") || window.SAM_ARTICLES[0].id;
    const a = window.SAM_ARTICLES.find(x=>x.id===id) || window.SAM_ARTICLES[0];
    detail.innerHTML = `
      <p class="kicker">${a.category}</p>
      <h1 class="th-serif">${a.title}</h1>
      <p class="cap">${a.dateTh} · ${a.credit}</p>
      <div class="pic" style="margin:24px 0 28px;overflow:hidden;max-height:520px;"><img src="${a.image}" alt="" style="width:100%;height:520px;object-fit:cover;object-position:center 18%;"></div>
      <div class="article-body">
        <p class="sample-flag">ข้อความตัวอย่างสำหรับเดโม — ยังไม่ใช่เนื้อข่าวหรือบทความจริงจากบริษัท ชื่อเรื่อง วันที่ และคำบรรยายภาพอ้างจากโพสต์เพจเฟซบุ๊ก wearesamfamily เท่านั้น ไม่ได้แต่งเติมข้อเท็จจริง</p>
        <p>${a.excerpt}</p>
        <p>หน้านี้เป็นแม่แบบหน้ารายละเอียดบทความ เมื่อสร้างเว็บจริง ลูกค้าจะอัปเดตบทความ หมวดหมู่ และเนื้อหาได้เอง ส่วนในเดโมใช้เฉพาะรายการที่มาจากโพสต์จริงของเพจแซม</p>
        <p><a class="btn btn-line" href="articles.html">กลับสู่รายการบทความ</a></p>
      </div>`;
    document.title = a.title + " — บทความตัวอย่าง SAM Security";
  }
})();
