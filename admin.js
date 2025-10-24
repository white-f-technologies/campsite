// Check authentication
if (window.location.pathname.includes('admin.html') && 
    sessionStorage.getItem('adminAuthenticated') !== 'true' && 
    document.getElementById('adminContent').style.display !== 'block') {
    // Redirect to home if not authenticated
   
}

// Current media type (default: image)
let currentMediaType = 'image';
let selectedFile = null;

// Initialize media type buttons
document.querySelectorAll('.media-type-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.media-type-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentMediaType = this.dataset.type;
        
        // Update file input accept attribute
        const acceptMap = {
            image: 'image/*',
            video: 'video/*',
            audio: 'audio/*',
            document: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx'
        };
        document.getElementById('mediaUpload').accept = acceptMap[currentMediaType];
    });
});

// Handle file selection
document.getElementById('mediaUpload').addEventListener('change', function(e) {
    selectedFile = e.target.files[0];
    if (!selectedFile) return;
    
    // Validate file size (10MB max)
    if (selectedFile.size > 50 * 10024 * 10024) {
        alert('File too large! Maximum 10MB allowed.');
        return;
    }
    
    const previewContainer = document.getElementById('mediaPreviewContainer');
    previewContainer.innerHTML = '';
    
    // Create preview based on media type
    if (currentMediaType === 'image') {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewContainer.innerHTML = `
                <img src="${e.target.result}" class="thumbnail" alt="Image preview">
                <p>${selectedFile.name} (${formatFileSize(selectedFile.size)})</p>
            `;
        };
        reader.readAsDataURL(selectedFile);
    } 
    else if (currentMediaType === 'video') {
        const videoURL = URL.createObjectURL(selectedFile);
        previewContainer.innerHTML = `
            <video controls class="thumbnail" src="${videoURL}"></video>
            <p>${selectedFile.name} (${formatFileSize(selectedFile.size)})</p>
        `;
    }
    else if (currentMediaType === 'audio') {
        const audioURL = URL.createObjectURL(selectedFile);
        previewContainer.innerHTML = `
            <audio controls src="${audioURL}"></audio>
            <p>${selectedFile.name} (${formatFileSize(selectedFile.size)})</p>
        `;
    }
    else {
        previewContainer.innerHTML = `
            <div style="padding: 15px; background: #ecf0f1; border-radius: 5px;">
                <i class="fas fa-file" style="font-size: 24px;"></i>
                <p>${selectedFile.name} (${formatFileSize(selectedFile.size)})</p>
            </div>
        `;
    }
});

// Format file size
function formatFileSize(bytes) {
    if (bytes < 10024) return bytes + ' bytes';
    else if (bytes < 10048576) return (bytes / 10024).toFixed(1) + ' KB';
    else return (bytes / 10048576).toFixed(1) + ' MB';
}

// Load existing news
function loadNews() {
    if (sessionStorage.getItem('adminAuthenticated') !== 'true') return;
    
    const news = JSON.parse(localStorage.getItem('mutanywanaNews')) || [];
    const newsList = document.getElementById('newsList');
    
    newsList.innerHTML = '<h2>📋 Current News</h2>';
    
    if (news.length === 0) {
        newsList.innerHTML += '<p>No news items yet. Add your first news item above!</p>';
    } else {
        news.forEach((item, index) => {
            let mediaHTML = '';
            if (item.media) {
                if (item.mediaType === 'image') {
                    mediaHTML = `<img src="${item.media}" class="thumbnail" alt="News image">`;
                } 
                else if (item.mediaType === 'video') {
                    mediaHTML = `
                        <video controls class="thumbnail" src="${item.media}">
                            Your browser doesn't support HTML5 video
                        </video>
                    `;
                }
                else if (item.mediaType === 'audio') {
                    mediaHTML = `<audio controls src="${item.media}"></audio>`;
                }
                else {
                    mediaHTML = `
                        <div style="margin-top: 10px;">
                            <a href="${item.media}" download="${item.mediaName || 'document'}" 
                               style="color: #3498db; text-decoration: none;">
                                <i class="fas fa-file-download"></i> Download ${item.mediaType} file
                            </a>
                        </div>
                    `;
                }
            }
            
            newsList.innerHTML += `
                <div class="news-item" data-index="${index}">
                    <button class="delete-btn" onclick="deleteNews(${index})">×</button>
                    <h3>${item.title}</h3>
                    <p class="date">📅 ${new Date(item.date).toLocaleDateString()}</p>
                    <p>${item.content}</p>
                    ${item.media ? `<div class="news-media">${mediaHTML}</div>` : ''}
                </div>
            `;
        });
    }
}

// Add new news
document.getElementById('newsForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Basic validation
    if (!document.getElementById('newsTitle').value || 
        !document.getElementById('newsDate').value || 
        !document.getElementById('newsContent').value) {
        alert('Please fill all required fields!');
        return;
    }
    
    const newsItem = {
        title: document.getElementById('newsTitle').value,
        date: document.getElementById('newsDate').value,
        content: document.getElementById('newsContent').value,
        mediaType: currentMediaType,
        createdAt: new Date().toISOString()
    };
    
    // Handle media file if selected
    if (selectedFile) {
        try {
            // In a real app, you would upload to server here
            // For demo, we'll use Data URL (not recommended for production)
            const mediaData = await readFileAsDataURL(selectedFile);
            newsItem.media = mediaData;
            newsItem.mediaName = selectedFile.name;
        } catch (error) {
            console.error('Error reading file:', error);
            alert('Error processing media file');
            return;
        }
    }
    
    const existingNews = JSON.parse(localStorage.getItem('mutanywanaNews') || '[]');
    existingNews.unshift(newsItem);
    localStorage.setItem('mutanywanaNews', JSON.stringify(existingNews));
    
    // Reset form
    this.reset();
    document.getElementById('mediaPreviewContainer').innerHTML = '';
    selectedFile = null;
    
    // Reload news
    loadNews();
    alert('News published successfully!');
});

// Helper function to read files
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Delete news
function deleteNews(index) {
    if (!confirm('Are you sure you want to delete this news item?')) return;
    
    const news = JSON.parse(localStorage.getItem('mutanywanaNews'));
    news.splice(index, 1);
    localStorage.setItem('mutanywanaNews', JSON.stringify(news));
    loadNews();
}

// Initialize on page load
if (sessionStorage.getItem('adminAuthenticated') === 'true') {
    loadNews();
}