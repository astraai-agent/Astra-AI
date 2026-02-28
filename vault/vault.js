const render = async () => {
    const { vaultData = {}, vaultFiles = {} } = await chrome.storage.local.get(['vaultData', 'vaultFiles']);
    const dList = document.getElementById('data-list');
    const fList = document.getElementById('file-list');
    
    dList.innerHTML = ''; fList.innerHTML = '';

    // Intelligence List
    Object.entries(vaultData).forEach(([k, v]) => {
        const r = document.createElement('div');
        r.className = 'row';
        r.innerHTML = `<div><strong style="color:#38bdf8;font-size:10px;">${k.toUpperCase()}</strong><p style="margin:5px 0 0 0;font-weight:600;">${v}</p></div><button class="btn-danger" style="margin:0; padding:8px 15px; font-size:10px;">Delete</button>`;
        r.querySelector('button').onclick = async () => { delete vaultData[k]; await chrome.storage.local.set({vaultData}); render(); };
        dList.appendChild(r);
    });

    // File Repository
    Object.entries(vaultFiles).forEach(([name, data]) => {
        const r = document.createElement('div');
        r.className = 'row';
        r.innerHTML = `<div><strong style="color:#7c3aed;font-size:10px;">DOCUMENT</strong><p style="margin:5px 0 0 0;font-weight:600;">File: ${name}</p></div>
        <div style="display:flex; gap:10px;">
            <a href="${data}" download="${name}" class="btn-dl">Download</a>
            <button class="btn-danger" style="margin:0; padding:8px 15px; font-size:10px;">Purge</button>
        </div>`;
        r.querySelector('.btn-danger').onclick = async () => { delete vaultFiles[name]; await chrome.storage.local.set({vaultFiles}); render(); };
        fList.appendChild(r);
    });
};

document.getElementById('add-m').onclick = async () => {
    const k = document.getElementById('m-key').value.trim();
    const v = document.getElementById('m-val').value.trim();
    if (k && v) {
        const { vaultData = {} } = await chrome.storage.local.get('vaultData');
        vaultData[k] = v;
        await chrome.storage.local.set({ vaultData });
        document.getElementById('m-key').value = ''; 
        document.getElementById('m-val').value = '';
        render();
    }
};

const fInput = document.getElementById('f-input');
const fTrigger = document.getElementById('f-trigger');
const fStatus = document.getElementById('f-status');

fTrigger.onclick = () => fInput.click();
fInput.onchange = (e) => fStatus.innerText = e.target.files[0] ? `Ready: ${e.target.files[0].name}` : "No file selected";

document.getElementById('add-f').onclick = async () => {
    const label = document.getElementById('f-label').value.trim();
    const file = fInput.files[0];
    if (label && file) {
        const reader = new FileReader();
        reader.onload = async () => {
            const { vaultFiles = {} } = await chrome.storage.local.get('vaultFiles');
            vaultFiles[label] = reader.result;
            await chrome.storage.local.set({ vaultFiles });
            document.getElementById('f-label').value = ''; 
            fStatus.innerText = "No file selected"; 
            fInput.value = '';
            render();
        };
        reader.readAsDataURL(file);
    }
};

document.getElementById('wipe').onclick = () => chrome.storage.local.clear().then(render);
render();