// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyD2sYEhUhXHkR4TjAlBk63rw-Gp4Yb9K8U",
    authDomain: "pooja-photography-20ae9.firebaseapp.com",
    projectId: "pooja-photography-20ae9",
    messagingSenderId: "502299725868",
    appId: "1:502299725868:web:fda28c05b1fb4e6b364189",
    measurementId: "G-17DT6TEX7F"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Default sample photos (removed - now empty)
const defaultPhotos = [];

// DOM Elements
const galleryGrid = document.getElementById('galleryGrid');
const navMenu = document.getElementById('navMenu');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const contactBtn = document.getElementById('contactBtn');
const contactSection = document.getElementById('contactSection');
const contactForm = document.getElementById('contactForm');

// State
let photos = [];
let categories = [];
let currentCategory = 'all';

// Initialize
async function init() {
    await fetchCategories();
    await fetchPhotosFromFirebase();
    await loadSocialLinks();
    renderGallery();
    setupEventListeners();
}

// Fetch categories from Firebase
async function fetchCategories() {
    try {
        const snapshot = await db.collection('categories').get();
        if (!snapshot.empty) {
            categories = snapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.data().name
            }));
        }
        renderNav();
    } catch (error) {
        console.error('Error fetching categories:', error);
        renderNav();
    }
}

// Render navigation menu
function renderNav() {
    if (!navMenu) return;
    
    // Add "All" button
    let navHTML = `<button class="nav-item active" data-category="all"><span class="nav-text">All</span></button>`;
    
    // Add category buttons
    categories.forEach(cat => {
        navHTML += `<button class="nav-item" data-category="${cat.id}"><span class="nav-text">${cat.name}</span></button>`;
    });
    
    navMenu.innerHTML = navHTML;
    
    // Setup event listeners on new nav items
    setupEventListeners();
}

// Fetch photos from Firebase
async function fetchPhotosFromFirebase() {
    try {
        const snapshot = await db.collection('photos')
            .orderBy('createdAt', 'desc')
            .get();

        const firebasePhotos = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        // Always set photos (empty array if no photos)
        photos = firebasePhotos;
    } catch (error) {
        console.error('Error fetching photos:', error);
        photos = [];
    }
}

// Render gallery
function renderGallery() {
    const filteredPhotos = currentCategory === 'all' 
        ? photos 
        : photos.filter(photo => photo.category === currentCategory);

    galleryGrid.innerHTML = filteredPhotos.map(photo => `
        <div class="gallery-item" data-id="${photo.id}">
            <img src="${photo.imageData || photo.src}" alt="Photo" loading="lazy" onerror="this.src='https://via.placeholder.com/600x450?text=Image+Not+Found'">
            <div class="gallery-overlay">
                <div class="gallery-category">${formatCategory(photo.category)}</div>
            </div>
        </div>
    `).join('');

    // Add click handlers
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            const photo = photos.find(p => String(p.id) === String(id));
            if (photo) {
                openLightbox(photo);
            }
        });
    });
}

// Format category name
function formatCategory(category) {
    return category.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// Setup event listeners
function setupEventListeners() {
    // Category navigation - query dynamically since nav is rendered
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            currentCategory = item.dataset.category;
            renderGallery();
        });
    });

    // Contact button
    contactBtn.addEventListener('click', () => {
        // Deactivate all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        contactBtn.classList.add('active');
        // Hide gallery, show contact
        galleryGrid.style.display = 'none';
        contactSection.style.display = 'block';
    });

    // Contact form submission
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('.submit-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        
        const formData = {
            name: document.getElementById('contactName').value,
            email: document.getElementById('contactEmail').value,
            phone: document.getElementById('contactPhone').value,
            service: document.getElementById('contactService').value,
            message: document.getElementById('contactMessage').value,
            submittedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        try {
            await db.collection('contacts').add(formData);
            
            contactSection.innerHTML = `
                <div class="contact-success">
                    <i class="fas fa-check-circle"></i>
                    <h3>Message Sent!</h3>
                    <p>Thank you for reaching out. I'll get back to you soon!</p>
                </div>
            `;
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        }
    });

    // Lightbox
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    });
}

// Open lightbox
function openLightbox(photo) {
    lightboxImg.src = photo.imageData || photo.src;
    lightboxImg.alt = "Photo";
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close lightbox
function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

// Load social media links
async function loadSocialLinks() {
    try {
        const doc = await db.collection('settings').doc('social').get();
        if (doc.exists) {
            const data = doc.data();
            
            const whatsappEl = document.getElementById('socialWhatsapp');
            const instagramEl = document.getElementById('socialInstagram');
            const facebookEl = document.getElementById('socialFacebook');
            const youtubeEl = document.getElementById('socialYoutube');
            
            if (data.whatsapp && whatsappEl) {
                whatsappEl.href = data.whatsapp;
                whatsappEl.style.display = 'flex';
            }
            if (data.instagram && instagramEl) {
                instagramEl.href = data.instagram;
                instagramEl.style.display = 'flex';
            }
            if (data.facebook && facebookEl) {
                facebookEl.href = data.facebook;
                facebookEl.style.display = 'flex';
            }
            if (data.youtube && youtubeEl) {
                youtubeEl.href = data.youtube;
                youtubeEl.style.display = 'flex';
            }
        }
    } catch (error) {
        console.error('Error loading social links:', error);
    }
}

// Start the app
init();
