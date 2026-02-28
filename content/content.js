const injectAstra = () => {
    if (document.getElementById('astra-root')) return;
    const host = document.createElement('div');
    host.id = 'astra-root';
    document.body.appendChild(host);
    const shadow = host.attachShadow({mode: 'open'});
    
    const style = document.createElement('style');
    style.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&display=swap');
        #overlay {
            position: fixed; inset: 0; background: rgba(2,6,23,0.95); backdrop-filter: blur(20px);
            display: none; flex-direction: column; justify-content: center; align-items: center;
            z-index: 999999; color: #38bdf8; font-family: 'Inter', sans-serif;
        }
        #overlay.active { display: flex; }
        #rabbit { width: 180px; border-radius: 24px; margin-bottom: 20px; box-shadow: 0 0 50px rgba(56,189,248,0.3); }
        #bar { width: 200px; height: 6px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden; }
        #fill { width: 0%; height: 100%; background: #38bdf8; transition: width 0.3s; }
        #container { position: fixed; bottom: 30px; right: 30px; z-index: 999998; font-family: 'Inter', sans-serif; }
        #orb { 
            width: 65px; height: 65px; background: #0f172a; border-radius: 50%; border: 2px solid #38bdf8;
            cursor: pointer; display: flex; justify-content: center; align-items: center; overflow: hidden;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5); transition: 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        #orb:hover { transform: scale(1.1); border-color: #fff; }
        #orb img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
        #menu { 
            display: none; position: absolute; bottom: 80px; right: 0; background: #1e293b;
            border-radius: 20px; padding: 12px; width: 200px; flex-direction: column; gap: 8px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1);
        }
        #menu.show { display: flex; animation: popUp 0.3s ease; }
        @keyframes popUp { from { opacity:0; transform:translateY(15px); } to { opacity:1; transform:translateY(0); } }
        button { padding: 12px; border: none; border-radius: 12px; cursor: pointer; font-weight: 700; font-family: 'Inter'; transition: 0.2s; }
        .btn-fill { background: linear-gradient(135deg, #38bdf8, #2563eb); color: white; }
        .btn-sec { background: rgba(255,255,255,0.05); color: white; border: 1px solid rgba(255,255,255,0.1); }
        button:hover { transform: translateX(-5px); filter: brightness(1.2); }
    `;

    shadow.innerHTML = `<style>${style.textContent}</style>
        <div id="overlay">
            <img id="rabbit" src="${chrome.runtime.getURL('rabbit.gif')}">
            <div id="bar"><div id="fill"></div></div>
            <p style="margin-top:15px; font-weight:800; font-size:12px; letter-spacing:1px;">ASTRA NEURAL SYNC</p>
        </div>
        <div id="container">
            <div id="menu">
                <button class="btn-fill" id="f-act">Smart Fill AI</button>
                <button class="btn-sec" id="v-act">Vault Hub</button>
            </div>
            <div id="orb"><img src="${chrome.runtime.getURL('icons/icon-128.png')}"></div>
        </div>`;

    const orb = shadow.getElementById('orb');
    const menu = shadow.getElementById('menu');
    const overlay = shadow.getElementById('overlay');
    const fill = shadow.getElementById('fill');

    orb.onclick = () => menu.classList.toggle('show');
    shadow.getElementById('v-act').onclick = () => chrome.runtime.sendMessage({action:"open_vault"});

    shadow.getElementById('f-act').onclick = async () => {
        menu.classList.remove('show');
        overlay.classList.add('active');
        let prg = 0;
        const intrvl = setInterval(() => {
            prg += 15;
            if(prg > 100) prg = 100;
            fill.style.width = prg + '%';
        }, 150);

        const { vaultData = {} } = await chrome.storage.local.get('vaultData');
        const inputs = document.querySelectorAll('input:not([type="hidden"]), textarea');

        setTimeout(() => {
            clearInterval(intrvl);
            inputs.forEach(i => {
                const ctx = (i.name + i.id + i.placeholder + (i.labels?.[0]?.innerText || "")).toLowerCase();
                Object.entries(vaultData).forEach(([k, v]) => {
                    if (ctx.includes(k.toLowerCase())) {
                        i.value = v;
                        i.dispatchEvent(new Event('input', {bubbles:true}));
                    }
                });
            });
            setTimeout(() => { overlay.classList.remove('active'); fill.style.width='0%'; }, 500);
        }, 2000);
    };
};
injectAstra();