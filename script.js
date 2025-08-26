// Typing effect for tagline (home subtitle)
const typedTarget = document.getElementById('typed');
const cursor = document.querySelector('.cursor');
const phrase = "Welcome to my digital space";
let charIndex = 0;
let deleting = false;

function typeLoop(){
	if(!typedTarget) return;
	if(!deleting){
		typedTarget.textContent = phrase.slice(0, ++charIndex);
		if(charIndex === phrase.length){
			deleting = true;
			setTimeout(typeLoop, 1600);
			return;
		}
	}else{
		typedTarget.textContent = phrase.slice(0, --charIndex);
		if(charIndex === 0){
			deleting = false;
		}
	}
	setTimeout(typeLoop, deleting ? 45 : 85);
}

// Slide navigation system
function setupSlides(){
	const slides = Array.from(document.querySelectorAll('.slide'));
	const navButtons = Array.from(document.querySelectorAll('.site-nav .nav-link'));

	// Mark visible slides on load
	function computeActive(){
		const viewportCenter = window.scrollY + window.innerHeight * 0.5;
		slides.forEach((s)=>{
			const rect = s.getBoundingClientRect();
			const top = rect.top + window.scrollY;
			const bottom = top + rect.height;
			const isActive = viewportCenter >= top && viewportCenter <= bottom;
			s.classList.toggle('active', isActive);
		});
	}

	computeActive();
	window.addEventListener('scroll', computeActive, { passive:true });
	window.addEventListener('resize', computeActive);

	// Next buttons: scrollIntoView to the next slide
	document.querySelectorAll('[data-next]').forEach(btn=>{
		btn.addEventListener('click', ()=>{
			const parentSlide = btn.closest('.slide');
			if(!parentSlide) return;
			const idx = slides.indexOf(parentSlide);
			const nextSlide = slides[idx + 1];
			if(nextSlide){ nextSlide.scrollIntoView({ behavior:'smooth', block:'start' }); }
		});
	});

	// Top nav buttons (if present) jump by index
	navButtons.forEach(btn=>{
		btn.addEventListener('click', ()=>{
			const targetIdx = Number(btn.getAttribute('data-slide')) || 0;
			slides[targetIdx]?.scrollIntoView({ behavior:'smooth', block:'start' });
			document.querySelector('.site-nav')?.classList.remove('open');
			document.querySelector('.nav-toggle')?.setAttribute('aria-expanded','false');
		});
	});

	// Basic keyboard navigation
	document.addEventListener('keydown', (e)=>{
		const center = window.scrollY + window.innerHeight * 0.5;
		const currentIdx = slides.findIndex(s=>{
			const top = s.offsetTop; const bottom = top + s.offsetHeight;
			return center >= top && center < bottom;
		});
		if(e.key === 'PageDown' || e.key === 'ArrowDown') slides[currentIdx+1]?.scrollIntoView({behavior:'smooth'});
		if(e.key === 'PageUp' || e.key === 'ArrowUp') slides[currentIdx-1]?.scrollIntoView({behavior:'smooth'});
		if(e.key === 'Home') slides[0]?.scrollIntoView({behavior:'smooth'});
		if(e.key === 'End') slides[slides.length-1]?.scrollIntoView({behavior:'smooth'});
	});

	return {};
}

// Background animation (floating glowing particles with lines)
function setupBackground(){
	const canvas = document.getElementById('background');
	if(!canvas) return;
	const ctx = canvas.getContext('2d');

	let dpr = Math.max(1, window.devicePixelRatio || 1);
	let width = 0, height = 0;
	function resize(){
		const cssWidth = window.innerWidth;
		const cssHeight = window.innerHeight;
		dpr = Math.max(1, window.devicePixelRatio || 1);
		canvas.width = Math.floor(cssWidth * dpr);
		canvas.height = Math.floor(cssHeight * dpr);
		canvas.style.width = cssWidth + 'px';
		canvas.style.height = cssHeight + 'px';
		ctx.setTransform(dpr,0,0,dpr,0,0);
		width = cssWidth; height = cssHeight;
	}
	resize();
	window.addEventListener('resize', resize);

	const PARTICLE_COUNT = 90;
	const particles = Array.from({length: PARTICLE_COUNT}, () => ({
		x: Math.random() * width,
		y: Math.random() * height,
		r: Math.random() * 2 + 1.2,
		vx: (Math.random() - .5) * 0.35,
		vy: (Math.random() - .5) * 0.35
	}));

	function draw(){
		ctx.clearRect(0,0,width,height);
		// subtle gradient wash
		const grad = ctx.createLinearGradient(0,0,width,height);
		grad.addColorStop(0,'rgba(99,102,241,0.10)');
		grad.addColorStop(1,'rgba(139,92,246,0.10)');
		ctx.fillStyle = grad;
		ctx.fillRect(0,0,width,height);

		// draw particle connections
		const linkDist = Math.min(220, Math.max(120, Math.hypot(width, height) * 0.12));
		ctx.lineWidth = 1;
		for(let i=0;i<particles.length;i++){
			const a = particles[i];
			for(let j=i+1;j<particles.length;j++){
				const b = particles[j];
				const dx = a.x - b.x; const dy = a.y - b.y; const dist = Math.hypot(dx, dy);
				if(dist < linkDist){
					const alpha = 1 - (dist / linkDist);
					ctx.strokeStyle = `rgba(0,229,255,${0.10 * alpha})`;
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
				}
			}
		}

		// draw particles
		for(const p of particles){
			p.x += p.vx; p.y += p.vy;
			if(p.x <= 0 || p.x >= width) p.vx *= -1;
			if(p.y <= 0 || p.y >= height) p.vy *= -1;
			const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
			glow.addColorStop(0, 'rgba(0,229,255,0.65)');
			glow.addColorStop(1, 'rgba(0,229,255,0)');
			ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI*2); ctx.fill();
			ctx.fillStyle = 'rgba(226,249,255,0.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
		}

		requestAnimationFrame(draw);
	}
	draw();
}

// Footer year
function setYear(){
	const y = document.getElementById('year');
	if(y) y.textContent = String(new Date().getFullYear());
}

// Initialize after DOM content is loaded
document.addEventListener('DOMContentLoaded', ()=>{
	setYear();
	setupSlides();
	setupMobileMenu();
	setupBackground();
	requestAnimationFrame(typeLoop);
});


