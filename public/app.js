document.addEventListener('DOMContentLoaded', () => {
    // ---- Starry Background Generation ----
    const generateStars = (n) => {
        let value = `${Math.floor(Math.random()*2000)}px ${Math.floor(Math.random()*2000)}px #FFF`;
        for(let i=1; i<n; i++) {
            value += `, ${Math.floor(Math.random()*2000)}px ${Math.floor(Math.random()*2000)}px #FFF`;
        }
        return value;
    };
    
    // Inject CSS variable for stars or apply directly
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
        #stars { width: 1px; height: 1px; background: transparent; box-shadow: ${generateStars(700)}; animation: animStar 50s linear infinite; }
        #stars:after { content: " "; position: absolute; top: 2000px; width: 1px; height: 1px; background: transparent; box-shadow: ${generateStars(700)}; }
        #stars2 { width: 2px; height: 2px; background: transparent; box-shadow: ${generateStars(200)}; animation: animStar 100s linear infinite; }
        #stars2:after { content: " "; position: absolute; top: 2000px; width: 2px; height: 2px; background: transparent; box-shadow: ${generateStars(200)}; }
        #stars3 { width: 3px; height: 3px; background: transparent; box-shadow: ${generateStars(100)}; animation: animStar 150s linear infinite; }
        #stars3:after { content: " "; position: absolute; top: 2000px; width: 3px; height: 3px; background: transparent; box-shadow: ${generateStars(100)}; }
    `;
    document.head.appendChild(styleSheet);

    // ---- State & Elements ----
    let currentPhotoData = null;
    let cameraStream = null;
    let isSubmitting = false;

    const views = {
        main: document.getElementById('view-main'),
        form: document.getElementById('view-form'),
        confirm: document.getElementById('view-confirm')
    };

    const switchView = (viewName) => {
        Object.values(views).forEach(v => v.classList.remove('active'));
        views[viewName].classList.add('active');
        
        // Reset state on main view enter
        if(viewName === 'main') {
            loadProjects();
            stopCamera();
            currentPhotoData = null;
            document.getElementById('project-form').reset();
            resetPhotoUI();
        }
    };

    // ---- Navigation Handlers ----
    document.getElementById('btn-new-project').addEventListener('click', () => switchView('form'));
    document.getElementById('btn-cancel-form').addEventListener('click', () => switchView('main'));
    document.getElementById('btn-cancel-confirm').addEventListener('click', () => switchView('form'));

    // ---- Form Handling ----
    document.getElementById('project-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('input-name').value.trim();
        if(!name) {
            alert('Lütfen bir proje ismi girin!');
            return;
        }
        switchView('confirm');
    });

    // ---- Camera & Photo Logic ----
    const videoObj = document.getElementById('camera-stream');
    const photoCanvas = document.getElementById('photo-canvas');
    const photoPreview = document.getElementById('photo-preview');
    const placeholder = document.getElementById('camera-placeholder');

    const btnStartCam = document.getElementById('btn-start-camera');
    const btnTakePhoto = document.getElementById('btn-take-photo');
    const btnRetakePhoto = document.getElementById('btn-retake-photo');
    const btnUpload = document.getElementById('btn-upload-photo');
    const fileInput = document.getElementById('input-file');

    const stopCamera = () => {
        if(cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        videoObj.style.display = 'none';
        placeholder.style.display = 'block';
    };

    const resetPhotoUI = () => {
        photoPreview.style.display = 'none';
        placeholder.style.display = 'block';
        videoObj.style.display = 'none';
        btnStartCam.style.display = 'inline-block';
        btnTakePhoto.style.display = 'none';
        btnRetakePhoto.style.display = 'none';
    };

    btnStartCam.addEventListener('click', async () => {
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoObj.srcObject = cameraStream;
            videoObj.style.display = 'block';
            placeholder.style.display = 'none';
            photoPreview.style.display = 'none';
            
            btnStartCam.style.display = 'none';
            btnTakePhoto.style.display = 'inline-block';
            btnRetakePhoto.style.display = 'none';
        } catch (err) {
            alert('Kameraya erişilemedi: ' + err.message);
        }
    });

    btnTakePhoto.addEventListener('click', () => {
        if (!cameraStream) return;
        photoCanvas.width = videoObj.videoWidth;
        photoCanvas.height = videoObj.videoHeight;
        photoCanvas.getContext('2d').drawImage(videoObj, 0, 0);
        currentPhotoData = photoCanvas.toDataURL('image/jpeg', 0.8);
        
        stopCamera();
        photoPreview.src = currentPhotoData;
        photoPreview.style.display = 'block';
        placeholder.style.display = 'none';
        
        btnTakePhoto.style.display = 'none';
        btnRetakePhoto.style.display = 'inline-block';
        btnStartCam.style.display = 'none';
    });

    btnRetakePhoto.addEventListener('click', () => {
        currentPhotoData = null;
        btnStartCam.click(); // restart camera
    });

    btnUpload.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            currentPhotoData = event.target.result;
            stopCamera();
            photoPreview.src = currentPhotoData;
            photoPreview.style.display = 'block';
            placeholder.style.display = 'none';
            
            btnStartCam.style.display = 'none';
            btnTakePhoto.style.display = 'none';
            btnRetakePhoto.style.display = 'inline-block';
        };
        reader.readAsDataURL(file);
    });

    // ---- API Logic ----
    const loadProjects = async () => {
        try {
            const res = await fetch('/api/projects');
            const data = await res.json();
            const select = document.getElementById('projects-dropdown');
            select.innerHTML = '';
            
            if(data.data.length === 0) {
                select.innerHTML = '<option disabled>Henüz proje yok.</option>';
                return;
            }

            data.data.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id;
                const date = new Date(p.created_at).toLocaleDateString('tr-TR');
                opt.textContent = `[${date}] ${p.name} - Paydaşlar: ${p.stakeholders || 'Yok'}`;
                select.appendChild(opt);
            });
            // Reset delete button visibility on load
            document.getElementById('btn-delete-project').style.display = 'none';
        } catch(e) {
            console.error('Projeler yüklenemedi', e);
        }
    };

    // Show delete button when a project is selected
    document.getElementById('projects-dropdown').addEventListener('change', (e) => {
        if (e.target.value) {
            document.getElementById('btn-delete-project').style.display = 'inline-block';
        } else {
            document.getElementById('btn-delete-project').style.display = 'none';
        }
    });

    // Handle delete button click
    document.getElementById('btn-delete-project').addEventListener('click', async () => {
        const select = document.getElementById('projects-dropdown');
        const projectId = select.value;
        if (!projectId) return;

        if (!confirm('Seçili projeyi silmek istediğinize emin misiniz?')) {
            return;
        }

        try {
            const res = await fetch(`/api/projects/${projectId}`, {
                method: 'DELETE'
            });

            if (!res.ok) throw new Error('Silme işlemi başarısız');
            showNotification('🗑️ Proje silindi.');
            loadProjects(); // Reload the list
        } catch (e) {
            alert('Hata: ' + e.message);
        }
    });

    // Initial load
    loadProjects();

    // ---- Notification Logic ----
    const showNotification = (message) => {
        const p = document.createElement('div');
        p.className = 'notification';
        p.innerText = message;
        document.getElementById('notification-area').appendChild(p);
        setTimeout(() => p.remove(), 5000);
    };

    // ---- Submission & Animations ----
    const submitProject = async () => {
        if(isSubmitting) return;
        isSubmitting = true;

        const name = document.getElementById('input-name').value;
        const stakeholders = document.getElementById('input-stakeholders').value;

        // Visual feedback on button
        const btn = document.getElementById('btn-enter');
        btn.classList.add('active-press');
        document.querySelector('.glass-container').classList.add('shake');

        try {
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, stakeholders, photo_data: currentPhotoData })
            });

            if(!res.ok) throw new Error('Sunucu hatası');
            const result = await res.json();

            // Trigger FX
            triggerExplosionFX();
            
            setTimeout(() => {
                btn.classList.remove('active-press');
                document.querySelector('.glass-container').classList.remove('shake');
                switchView('main');
                showNotification('🚀 YENİ PROJE BAŞLATILDI: ' + name);
                isSubmitting = false;
            }, 1000);

        } catch(e) {
            alert('Kayıt başarısız: ' + e.message);
            isSubmitting = false;
            btn.classList.remove('active-press');
        }
    };

    document.getElementById('btn-enter').addEventListener('click', submitProject);

    // Global Key Listener for physical Enter key when in confirm view
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            // Check if we are in confirm view
            if (views.confirm.classList.contains('active')) {
                e.preventDefault(); // prevent form submits randomly
                submitProject();
            }
        }
    });

    // ---- Canvas Animations FX ----
    const canvas = document.getElementById('fx-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationActive = false;

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.angle = Math.random() * Math.PI * 2;
            this.speed = Math.random() * 20 + 5;
            this.radius = Math.random() * 5 + 2;
            this.life = 1.0;
            this.decay = Math.random() * 0.02 + 0.01;
            this.color = `hsl(${Math.random() * 360}, 100%, 50%)`; // RGB Burst
        }
        update() {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            this.life -= this.decay;
            this.radius *= 0.95;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = Math.max(0, this.life);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        }
    }

    let spiralAngle = 0;
    let spiralActive = false;
    let spiralRadius = 50;

    const loop = () => {
        if(!animationActive) return;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height); // Trail effect
        
        if (spiralActive) {
            for(let i=0; i<3; i++) {
                spiralAngle += 0.2;
                spiralRadius += 2;
                const x = canvas.width/2 + Math.cos(spiralAngle) * spiralRadius;
                const y = canvas.height/2 + Math.sin(spiralAngle) * spiralRadius;
                
                ctx.beginPath();
                ctx.arc(x, y, 10, 0, Math.PI * 2);
                ctx.fillStyle = `hsl(${(spiralAngle*20)%360}, 100%, 50%)`;
                ctx.fill();
            }
            if (spiralRadius > Math.max(canvas.width, canvas.height)) {
                spiralActive = false;
            }
        }

        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => { p.update(); p.draw(); });

        if(particles.length > 0 || spiralActive) {
            requestAnimationFrame(loop);
        } else {
            animationActive = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    const triggerExplosionFX = () => {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Spawn particles
        for (let i = 0; i < 150; i++) {
            particles.push(new Particle(centerX, centerY));
        }
        
        spiralAngle = 0;
        spiralRadius = 10;
        spiralActive = true;
        
        if(!animationActive) {
            animationActive = true;
            loop();
        }
    };
});
