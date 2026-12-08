// Apps Script portofolio memecah teks yang mengandung koma menjadi array.
// Gabungkan kembali dengan ", " untuk kolom teks biasa; kolom daftar tetap array.
// Format teks panjang dari Sheet: baris kosong = paragraf baru, **tebal**, baris "**Judul**" sendiri = subjudul.
// Kalau teks sudah berisi HTML, biarkan apa adanya.
window.formatRichText = function (text) {
    if (!text) return '';
    const str = String(text);
    if (/<\/?(p|div|ul|ol|li|br|strong|b|h\d)\b/i.test(str)) return str;
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return str.replace(/\r/g, '').split(/\n\s*\n/).map(block => {
        const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
        if (!lines.length) return '';
        let html = '';
        if (/^\*\*[^*]+\*\*$/.test(lines[0])) {
            html += `<h3 class="text-lg font-semibold text-gray-800 mt-2">${esc(lines.shift().slice(2, -2))}</h3>`;
        }
        if (lines.length) html += `<p>${lines.map(inline).join('<br>')}</p>`;
        return html;
    }).join('');
};

window.normalizePortfolioItem = function (item) {
    const LIST_FIELDS = ['section_1_content', 'section_2_content', 'attachment_items'];
    const out = {};
    Object.keys(item || {}).forEach(key => {
        const v = item[key];
        out[key] = Array.isArray(v) && !LIST_FIELDS.includes(key) ? v.map(x => String(x).trim()).join(', ') : v;
    });
    return out;
};

document.addEventListener("DOMContentLoaded", function() {
    
    // Fungsi untuk memuat komponen (navbar, footer)
    const loadComponent = (elementId, filePath) => {
        return fetch(filePath)
            .then(response => {
                if (!response.ok) throw new Error(`Gagal memuat ${filePath}`);
                return response.text();
            })
            .then(data => {
                const element = document.getElementById(elementId);
                if (element) element.innerHTML = data;
            });
    };

    // Fungsi untuk menandai link navigasi yang aktif
    const setActiveNavLink = () => {
        const navLinks = document.querySelectorAll('.nav-link');
        let currentPage = window.location.pathname.split('/').pop();
        if (currentPage === '' || currentPage === 'index.html') {
            currentPage = 'index.html';
        }

        navLinks.forEach(link => {
            const linkPage = link.getAttribute('href').split('/').pop();
            if (linkPage === currentPage) {
                link.classList.add('text-blue-600', 'font-semibold');
                link.classList.remove('text-gray-700');
            }
        });
    };

    // --- FUNGSI BARU UNTUK MENU MOBILE ---
    const setupMobileMenu = () => {
        const menuButton = document.getElementById('mobile-menu-button');
        const mobileMenu = document.getElementById('mobile-menu');

        if (menuButton && mobileMenu) {
            menuButton.addEventListener('click', () => {
                // Toggle (munculkan/sembunyikan) menu dropdown
                mobileMenu.classList.toggle('hidden');
            });
        }
    };

    // --- ALUR UTAMA ---
    // Muat semua komponen
    Promise.all([
        loadComponent('navbar-placeholder', 'navbar.html'),
        loadComponent('footer-placeholder', 'footer.html')
    ]).then(() => {
        // Setelah semua komponen dimuat, jalankan fungsi-fungsi ini
        setActiveNavLink();
        setupMobileMenu(); // Jalankan fungsi menu mobile
        const yearEl = document.getElementById('footer-year');
        if (yearEl) yearEl.textContent = new Date().getFullYear();
        feather.replace(); // Render semua ikon
    }).catch(error => {
        console.error("Gagal memuat komponen penting:", error);
    });
});