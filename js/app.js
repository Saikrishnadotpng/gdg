document.addEventListener('DOMContentLoaded', () => {
    const blogListContainer = document.getElementById('blog-grid');
    const blogListView = document.getElementById('blog-list-view');
    const articleDetailView = document.getElementById('article-detail-view');
    const aboutView = document.getElementById('about-view');
    const contactView = document.getElementById('contact-view');
    const fullArticleContainer = document.getElementById('full-article');
    const backButton = document.getElementById('back-button');
    const homeLink = document.getElementById('home-link');
    
    const views = [blogListView, articleDetailView, aboutView, contactView];
    
    function hideAllViews() {
        views.forEach(view => {
            if(view) {
                view.classList.remove('active-view');
                view.classList.add('hidden-view');
            }
        });
    }

    // Function to render the blog cards
    function renderBlogList() {
        if (!blogListContainer) return;
        
        blogPosts.forEach(post => {
            const card = document.createElement('article');
            card.className = 'blog-card';
            card.dataset.id = post.id;
            
            card.innerHTML = `
                <div class="card-image-wrap">
                    <img src="${post.image}" alt="${post.title}" class="card-image">
                </div>
                <div class="card-content">
                    <div class="card-meta">
                        <span class="category">${post.category}</span>
                        <span class="date">${post.date}</span>
                    </div>
                    <h3 class="card-title">${post.title}</h3>
                    <p class="card-excerpt">${post.excerpt}</p>
                    <span class="read-more">Read Article 
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M12 5L19 12L12 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </span>
                </div>
            `;
            
            card.addEventListener('click', () => loadArticle(post.id));
            blogListContainer.appendChild(card);
        });
    }

    // Function to load and display a specific article
    function loadArticle(id, isPopState = false) {
        const post = blogPosts.find(p => p.id === id);
        if (!post) return;
        
        fullArticleContainer.innerHTML = `
            <header class="article-header">
                <div class="article-meta">
                    <span>${post.category}</span>
                    <span>&bull;</span>
                    <span>${post.date}</span>
                </div>
                <h1 class="article-title">${post.title}</h1>
            </header>
            <img src="${post.image}" alt="${post.title}" class="article-hero-image">
            <div class="article-body">
                ${post.content}
            </div>
        `;
        
        // Ensure we scroll to top when opening an article
        window.scrollTo(0, 0);
        
        // Toggle Views
        hideAllViews();
        articleDetailView.classList.remove('hidden-view');
        articleDetailView.classList.add('active-view');

        // History API for native browser back button support
        if (!isPopState) {
            window.history.pushState({ view: 'article', id: id }, '', `#post-${id}`);
        }
    }

    // Function to go back to the blog list
    function showBlogList(e, isPopState = false) {
        if(e) e.preventDefault();
        
        hideAllViews();
        blogListView.classList.remove('hidden-view');
        blogListView.classList.add('active-view');

        if (!isPopState && window.location.hash) {
            window.history.pushState({ view: 'list' }, '', window.location.pathname + window.location.search);
        }
    }

    // Event Listeners for explicit buttons
    backButton.addEventListener('click', (e) => showBlogList(e));
    
    // Top-left Website Name/Logo click behavior -> Returns to Home (scrolls to top)
    homeLink.addEventListener('click', (e) => {
        e.preventDefault();
        showBlogList(null, true); // Ensure we are on the list view
        window.history.pushState({ view: 'list' }, '', window.location.pathname + window.location.search);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to the very top (Hero Section)
    });

    // Handle Native Browser Back/Forward Buttons
    window.addEventListener('popstate', (e) => {
        if (e.state && e.state.view === 'article') {
            loadArticle(e.state.id, true);
        } else if (e.state && e.state.view === 'about') {
            hideAllViews();
            aboutView.classList.add('active-view');
            aboutView.classList.remove('hidden-view');
        } else if (e.state && e.state.view === 'contact') {
            hideAllViews();
            contactView.classList.add('active-view');
            contactView.classList.remove('hidden-view');
        } else {
            showBlogList(null, true);
        }
    });

    // Initialize Menu Click behavior inside Nav
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const text = link.textContent.trim();
            if (text === 'Blog') {
                showBlogList(null, true);
                window.history.pushState({ view: 'list' }, '', window.location.pathname + window.location.search);
                const partition = document.getElementById('partition');
                if(partition) {
                    partition.scrollIntoView({ behavior: 'smooth' });
                }
            } else if (text === 'About') {
                hideAllViews();
                aboutView.classList.add('active-view');
                aboutView.classList.remove('hidden-view');
                window.scrollTo(0, 0);
                window.history.pushState({ view: 'about' }, '', '#about');
            } else if (text === 'Contact') {
                hideAllViews();
                contactView.classList.add('active-view');
                contactView.classList.remove('hidden-view');
                window.scrollTo(0, 0);
                window.history.pushState({ view: 'contact' }, '', '#contact');
            }
        });
    });

    // Initialize App
    // We replace the current history state to know we started on the list view
    window.history.replaceState({ view: 'list' }, '', window.location.pathname + window.location.search);
    renderBlogList();

    // Check if loaded with a hash (e.g., someone reloaded the page while on an article)
    if (window.location.hash.startsWith('#post-')) {
        const id = window.location.hash.replace('#post-', '');
        loadArticle(id, true);
    } else if (window.location.hash === '#about') {
        hideAllViews();
        aboutView.classList.add('active-view');
        aboutView.classList.remove('hidden-view');
        // Ensure menu is updated
        document.querySelectorAll('.nav-links a').forEach(l => {
            if (l.textContent.trim() === 'About') l.classList.add('active');
            else l.classList.remove('active');
        });
    } else if (window.location.hash === '#contact') {
        hideAllViews();
        contactView.classList.add('active-view');
        contactView.classList.remove('hidden-view');
        // Ensure menu is updated
        document.querySelectorAll('.nav-links a').forEach(l => {
            if (l.textContent.trim() === 'Contact') l.classList.add('active');
            else l.classList.remove('active');
        });
    }
})
