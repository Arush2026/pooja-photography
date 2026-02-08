// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyD2sYEhUhXHkR4TjAlBk63rw-Gp4Yb9K8U",
    authDomain: "pooja-photography-20ae9.firebaseapp.com",
    projectId: "pooja-photography-20ae9",
    messagingSenderId: "502299725868",
    appId: "1:502299725868:web:fda28c05b1fb4e6b364189",
    measurementId: "G-17DT6TEX7F"
};

// Admin credentials
const ADMIN_USERNAME = 'pooja';
const ADMIN_PASSWORD = 'pooja@3008';

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const adminDashboard = document.getElementById('adminDashboard');
const adminUsername = document.getElementById('adminUsername');
const adminPassword = document.getElementById('adminPassword');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');

// Navigation
const navItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');
const pageTitle = document.getElementById('pageTitle');

// Upload elements
const uploadArea = document.getElementById('uploadArea');
const photoFile = document.getElementById('photoFile');
const photoCategory = document.getElementById('photoCategory');
const previewArea = document.getElementById('previewArea');
const uploadSubmitBtn = document.getElementById('uploadSubmitBtn');

// Manage elements
const adminPhotosGrid = document.getElementById('adminPhotosGrid');
const filterCategory = document.getElementById('filterCategory');
const photoCount = document.getElementById('photoCount');
const messageCount = document.getElementById('messageCount');
const messagesList = document.getElementById('messagesList');

// Category elements
const newCategoryName = document.getElementById('newCategoryName');
const newCategoryId = document.getElementById('newCategoryId');
const addCategoryBtn = document.getElementById('addCategoryBtn');
const categoryList = document.getElementById('categoryList');

// Modal elements
const confirmModal = document.getElementById('confirmModal');
const cancelDelete = document.getElementById('cancelDelete');
const confirmDelete = document.getElementById('confirmDelete');

// State
let allPhotos = [];
let categories = [
    { id: 'baby-shoot', name: 'Baby Shoot' },
    { id: 'recent', name: 'Recent' },
    { id: 'wedding', name: 'Wedding' },
    { id: 'family', name: 'Family' },
    { id: 'portrait', name: 'Portrait' }
];
let photoToDelete = null;
let categoryToDelete = null;
let messageToDelete = null;
let selectedFiles = [];

// Category icons mapping
const categoryIcons = {
    'baby-shoot': 'fa-baby',
    'recent': 'fa-clock',
    'wedding': 'fa-heart',
    'family': 'fa-users',
    'portrait': 'fa-user'
};

// Check if already logged in
if (sessionStorage.getItem('adminLoggedIn') === 'true') {
    showDashboard();
}

// Login functionality
const loginForm = document.getElementById('loginForm');
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkLogin();
});

function checkLogin() {
    if (adminUsername.value === ADMIN_USERNAME && adminPassword.value === ADMIN_PASSWORD) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        showDashboard();
    } else {
        adminPassword.style.borderColor = '#e53935';
        adminPassword.value = '';
        adminPassword.placeholder = 'Invalid credentials!';
        setTimeout(() => {
            adminPassword.style.borderColor = '';
            adminPassword.placeholder = 'Enter password';
        }, 2000);
    }
}

function showDashboard() {
    loginScreen.style.display = 'none';
    adminDashboard.style.display = 'flex';
    loadCategories();
    loadPhotos();
    loadMessages();
}

// Logout
logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('adminLoggedIn');
    location.reload();
});

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        
        // Update active nav
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Update tab content
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById(tab + 'Tab').classList.add('active');
        
        // Update title
        const titles = {
            'upload': 'Upload Photos',
            'manage': 'Manage Photos',
            'categories': 'Categories',
            'messages': 'Messages'
        };
        pageTitle.textContent = titles[tab];
    });
});

// File upload handling
uploadArea.addEventListener('click', () => photoFile.click());

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#667eea';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
        handleFiles(files);
    }
});

photoFile.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFiles(Array.from(e.target.files));
    }
});

function handleFiles(files) {
    selectedFiles = files;
    
    // Show previews
    const previews = files.map((file, index) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                resolve(`<div class="preview-item"><img src="${e.target.result}" alt="Preview ${index + 1}"><span>${index + 1}</span></div>`);
            };
            reader.readAsDataURL(file);
        });
    });
    
    Promise.all(previews).then(html => {
        previewArea.innerHTML = `<div class="preview-grid">${html.join('')}</div>`;
    });
    
    // Update button text
    uploadSubmitBtn.innerHTML = `<i class="fas fa-upload"></i> Upload ${files.length} Photo${files.length > 1 ? 's' : ''}`;
}

// Image compression and watermark function
function compressAndWatermark(file, maxWidth = 1200, maxHeight = 1200, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        img.onload = () => {
            let width = img.width;
            let height = img.height;
            
            // Calculate new dimensions
            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            // Add watermark
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            
            const watermarkText = '© POOJA PHOTOGRAPHY';
            const padding = 20;
            ctx.fillText(watermarkText, width - padding, height - padding);
            ctx.restore();
            
            // Convert to base64 with compression
            const watermarkedBase64 = canvas.toDataURL('image/jpeg', quality);
            resolve(watermarkedBase64);
        };
        
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
    });
}

// Upload photos (multiple files with compression)
uploadSubmitBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) {
        alert('Please select photos first!');
        return;
    }
    
    uploadSubmitBtn.disabled = true;
    const total = selectedFiles.length;
    
    for (let i = 0; i < total; i++) {
        const file = selectedFiles[i];
        uploadSubmitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Compressing & Uploading ${i + 1}/${total}...`;
        
        try {
            // Compress and add watermark before uploading
            const watermarkedBase64 = await compressAndWatermark(file);
            
            await db.collection('photos').add({
                category: photoCategory.value,
                imageData: watermarkedBase64,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error('Upload error:', error);
            alert(`Failed to upload photo ${i + 1}: ${error.message}`);
        }
    }
    
    // Reset form
    selectedFiles = [];
    photoFile.value = '';
    previewArea.innerHTML = '<p class="preview-text">Image preview will appear here</p>';
    
    uploadSubmitBtn.innerHTML = '<i class="fas fa-check"></i> All Uploaded!';
    setTimeout(() => {
        uploadSubmitBtn.disabled = false;
        uploadSubmitBtn.innerHTML = '<i class="fas fa-upload"></i> Upload Photo';
    }, 2000);
    
    loadPhotos();
});

// Load categories from Firestore or use defaults
async function loadCategories() {
    try {
        const snapshot = await db.collection('categories').get();
        if (!snapshot.empty) {
            categories = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        }
        renderCategories();
        updateCategorySelects();
    } catch (error) {
        console.error('Error loading categories:', error);
        renderCategories();
    }
}

// Add new category
addCategoryBtn.addEventListener('click', async () => {
    const name = newCategoryName.value.trim();
    const id = newCategoryId.value.trim().toLowerCase().replace(/\s+/g, '-');
    
    if (!name || !id) {
        alert('Please enter both category name and ID');
        return;
    }
    
    if (categories.some(cat => cat.id === id)) {
        alert('Category ID already exists');
        return;
    }
    
    try {
        await db.collection('categories').doc(id).set({ name });
        categories.push({ id, name });
        
        newCategoryName.value = '';
        newCategoryId.value = '';
        
        renderCategories();
        updateCategorySelects();
        alert('Category added successfully!');
    } catch (error) {
        console.error('Error adding category:', error);
        alert('Failed to add category');
    }
});

// Remove category
async function removeCategory(id) {
    const hasPhotos = allPhotos.some(p => p.category === id);
    if (hasPhotos) {
        alert('Cannot delete category that has photos. Move or delete those photos first.');
        return;
    }
    
    categoryToDelete = id;
    confirmModal.querySelector('h3').textContent = 'Delete Category?';
    confirmModal.querySelector('p').textContent = 'Are you sure you want to delete this category?';
    confirmModal.classList.add('active');
}

// Render category list
function renderCategories() {
    categoryList.innerHTML = categories.map(cat => `
        <div class="category-item" data-id="${cat.id}">
            <div class="category-info">
                <h4>${cat.name}</h4>
                <p>ID: ${cat.id}</p>
            </div>
            <div class="category-actions">
                <button class="btn-small btn-remove" onclick="removeCategory('${cat.id}')">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `).join('');
}

// Update category dropdowns
function updateCategorySelects() {
    const options = categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
    photoCategory.innerHTML = options;
    filterCategory.innerHTML = '<option value="all">All Categories</option>' + options;
}

// Load all photos
async function loadPhotos() {
    try {
        const snapshot = await db.collection('photos')
            .orderBy('createdAt', 'desc')
            .get();
        
        allPhotos = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        photoCount.textContent = allPhotos.length;
        renderPhotos();
    } catch (error) {
        console.error('Error loading photos:', error);
    }
}

// Render photos (without titles)
function renderPhotos() {
    const categoryFilter = filterCategory.value;
    
    let filtered = allPhotos.filter(photo => {
        return categoryFilter === 'all' || photo.category === categoryFilter;
    });
    
    if (filtered.length === 0) {
        adminPhotosGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">No photos found</p>';
        return;
    }
    
    adminPhotosGrid.innerHTML = filtered.map(photo => {
        const catName = categories.find(c => c.id === photo.category)?.name || photo.category;
        return `
        <div class="photo-card" data-id="${photo.id}">
            <img src="${photo.imageData || photo.url}" alt="Photo" loading="lazy">
            <div class="photo-info">
                <div class="photo-category">${catName}</div>
                <div class="photo-actions">
                    <button class="btn-view" onclick="viewPhoto('${photo.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn-delete" onclick="confirmDeletePhoto('${photo.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `}).join('');
}

// Filter photos
filterCategory.addEventListener('change', renderPhotos);

// View photo
function viewPhoto(id) {
    const photo = allPhotos.find(p => p.id === id);
    if (photo) {
        window.open(photo.imageData || photo.url, '_blank');
    }
}

// Confirm delete photo
function confirmDeletePhoto(id) {
    photoToDelete = id;
    categoryToDelete = null;
    confirmModal.querySelector('h3').textContent = 'Delete Photo?';
    confirmModal.querySelector('p').textContent = 'Are you sure you want to delete this photo? This action cannot be undone.';
    confirmModal.classList.add('active');
}

cancelDelete.addEventListener('click', () => {
    confirmModal.classList.remove('active');
    photoToDelete = null;
    categoryToDelete = null;
});

confirmDelete.addEventListener('click', async () => {
    if (categoryToDelete) {
        // Delete category
        try {
            await db.collection('categories').doc(categoryToDelete).delete();
            categories = categories.filter(c => c.id !== categoryToDelete);
            renderCategories();
            updateCategorySelects();
            confirmModal.classList.remove('active');
            categoryToDelete = null;
        } catch (error) {
            console.error('Error deleting category:', error);
            alert('Failed to delete category');
        }
    } else if (photoToDelete) {
        // Delete photo
        try {
            await db.collection('photos').doc(photoToDelete).delete();
            confirmModal.classList.remove('active');
            photoToDelete = null;
            loadPhotos();
        } catch (error) {
            console.error('Delete error:', error);
            alert('Failed to delete photo');
        }
    } else if (messageToDelete) {
        // Delete message
        try {
            await db.collection('contacts').doc(messageToDelete).delete();
            confirmModal.classList.remove('active');
            messageToDelete = null;
            loadMessages();
        } catch (error) {
            console.error('Delete error:', error);
            alert('Failed to delete message');
        }
    }
});

// Load messages from Firestore
async function loadMessages() {
    try {
        const snapshot = await db.collection('contacts')
            .orderBy('submittedAt', 'desc')
            .get();
        
        const messages = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        messageCount.textContent = messages.length;
        renderMessages(messages);
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

// Render messages list
function renderMessages(messages) {
    if (messages.length === 0) {
        messagesList.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No messages yet</p>';
        return;
    }
    
    messagesList.innerHTML = messages.map(msg => {
        const date = msg.submittedAt ? new Date(msg.submittedAt.toDate()).toLocaleString() : 'Unknown date';
        const serviceName = categories.find(c => c.id === msg.service)?.name || msg.service;
        return `
        <div class="message-card">
            <div class="message-header">
                <div class="message-info">
                    <h4>${msg.name}</h4>
                    <span class="message-date">${date}</span>
                </div>
                <div class="message-actions">
                    <span class="message-service">${serviceName}</span>
                    <button class="btn-small btn-remove" onclick="confirmDeleteMessage('${msg.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="message-body">
                <p><strong>Email:</strong> ${msg.email}</p>
                ${msg.phone ? `<p><strong>Phone:</strong> ${msg.phone}</p>` : ''}
                ${msg.message ? `<p class="message-text">${msg.message}</p>` : ''}
            </div>
        </div>
    `}).join('');
}

// Confirm delete message
function confirmDeleteMessage(id) {
    messageToDelete = id;
    photoToDelete = null;
    categoryToDelete = null;
    confirmModal.querySelector('h3').textContent = 'Delete Message?';
    confirmModal.querySelector('p').textContent = 'Are you sure you want to delete this inquiry?';
    confirmModal.classList.add('active');
}

// Social Media Elements
const whatsappLink = document.getElementById('whatsappLink');
const instagramLink = document.getElementById('instagramLink');
const facebookLink = document.getElementById('facebookLink');
const youtubeLink = document.getElementById('youtubeLink');
const saveSocialBtn = document.getElementById('saveSocialBtn');

// Load social media links
async function loadSocialLinks() {
    try {
        const doc = await db.collection('settings').doc('social').get();
        if (doc.exists) {
            const data = doc.data();
            whatsappLink.value = data.whatsapp || '';
            instagramLink.value = data.instagram || '';
            facebookLink.value = data.facebook || '';
            youtubeLink.value = data.youtube || '';
        }
    } catch (error) {
        console.error('Error loading social links:', error);
    }
}

// Save social media links
saveSocialBtn.addEventListener('click', async () => {
    saveSocialBtn.disabled = true;
    saveSocialBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    
    try {
        await db.collection('settings').doc('social').set({
            whatsapp: whatsappLink.value.trim(),
            instagram: instagramLink.value.trim(),
            facebook: facebookLink.value.trim(),
            youtube: youtubeLink.value.trim(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        saveSocialBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        setTimeout(() => {
            saveSocialBtn.disabled = false;
            saveSocialBtn.innerHTML = '<i class="fas fa-save"></i> Save Social Links';
        }, 2000);
    } catch (error) {
        console.error('Error saving social links:', error);
        alert('Failed to save social links');
        saveSocialBtn.disabled = false;
        saveSocialBtn.innerHTML = '<i class="fas fa-save"></i> Save Social Links';
    }
});

// Update showDashboard to also load social links
const originalShowDashboard = showDashboard;
showDashboard = function() {
    originalShowDashboard();
    loadSocialLinks();
};

// PDF Generation Elements
const downloadPdfBtn = document.getElementById('downloadPdfBtn');

// Generate and download PDF
downloadPdfBtn.addEventListener('click', async () => {
    downloadPdfBtn.disabled = true;
    downloadPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading photos...';
    
    try {
        // Ensure photos are loaded
        if (allPhotos.length === 0) {
            await loadPhotos();
        }
        
        downloadPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
        
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();
        
        // Add header
        pdf.setFontSize(24);
        pdf.setTextColor(102, 126, 234);
        pdf.text('Pooja Photography Portfolio', 105, 30, { align: 'center' });
        
        // Add date
        pdf.setFontSize(12);
        pdf.setTextColor(100, 100, 100);
        const today = new Date().toLocaleDateString();
        pdf.text(`Generated: ${today}`, 105, 45, { align: 'center' });
        pdf.text(`Total Photos: ${allPhotos.length}`, 105, 55, { align: 'center' });
        
        // Add photos by category
        let yPosition = 80;
        const pageHeight = pdf.internal.pageSize.height;
        const pageWidth = pdf.internal.pageSize.width;
        
        for (const category of categories) {
            const categoryPhotos = allPhotos.filter(photo => photo.category === category.id);
            
            if (categoryPhotos.length > 0) {
                // Check if we need a new page
                if (yPosition > pageHeight - 100) {
                    pdf.addPage();
                    yPosition = 30;
                }
                
                // Category title
                pdf.setFontSize(18);
                pdf.setTextColor(102, 126, 234);
                pdf.text(category.name, 20, yPosition);
                pdf.text(`(${categoryPhotos.length} photos)`, pageWidth - 20, yPosition, { align: 'right' });
                yPosition += 25;
                
                // Add photos in this category
                for (let i = 0; i < categoryPhotos.length; i++) {
                    if (yPosition > pageHeight - 60) {
                        pdf.addPage();
                        yPosition = 30;
                    }
                    
                    pdf.setFontSize(12);
                    pdf.setTextColor(50, 50, 50);
                    pdf.text(`${i + 1}. Photo ${i + 1}`, 30, yPosition);
                    yPosition += 10;
                }
                
                yPosition += 20;
            }
        }
        
        // Add "All Photos" section
        if (yPosition > pageHeight - 80) {
            pdf.addPage();
            yPosition = 30;
        }
        
        pdf.setFontSize(16);
        pdf.setTextColor(102, 126, 234);
        pdf.text('All Photos in Gallery', 105, yPosition, { align: 'center' });
        yPosition += 20;
        
        // List all photos with their categories
        for (let i = 0; i < allPhotos.length; i++) {
            if (yPosition > pageHeight - 40) {
                pdf.addPage();
                yPosition = 30;
            }
            
            const photo = allPhotos[i];
            const catName = categories.find(c => c.id === photo.category)?.name || photo.category;
            
            pdf.setFontSize(10);
            pdf.setTextColor(50, 50, 50);
            pdf.text(`${i + 1}. ${catName} - Photo ${i + 1}`, 30, yPosition);
            yPosition += 12;
        }
        
        // Add contact info at the end
        if (yPosition > pageHeight - 80) {
            pdf.addPage();
            yPosition = 30;
        }
        
        pdf.setFontSize(14);
        pdf.setTextColor(102, 126, 234);
        pdf.text('Contact Information', 105, yPosition, { align: 'center' });
        yPosition += 20;
        
        pdf.setFontSize(12);
        pdf.setTextColor(50, 50, 50);
        pdf.text('Email: pooja@poojaphotography.com', 105, yPosition, { align: 'center' });
        yPosition += 10;
        pdf.text('Phone: +91 XXXXX XXXXX', 105, yPosition, { align: 'center' });
        yPosition += 10;
        pdf.text('Website: poojaphotography.com', 105, yPosition, { align: 'center' });
        
        // Save the PDF
        pdf.save('Pooja-Photography-Portfolio.pdf');
        
        downloadPdfBtn.innerHTML = '<i class="fas fa-check"></i> PDF Generated!';
        setTimeout(() => {
            downloadPdfBtn.disabled = false;
            downloadPdfBtn.innerHTML = '<i class="fas fa-download"></i> Download Portfolio PDF';
        }, 2000);
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please try again.');
        downloadPdfBtn.disabled = false;
        downloadPdfBtn.innerHTML = '<i class="fas fa-download"></i> Download Portfolio PDF';
    }
});
