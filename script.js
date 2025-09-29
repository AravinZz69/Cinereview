

class CineReview {
    constructor() {
        this.currentPage = 1;
        this.currentSearchTerm = '';
        this.currentMovies = [];
        this.currentMovieId = null;
        this.apiKeys = {
            omdb: localStorage.getItem('omdb_api_key') || '18eb08b1',
            tmdb: localStorage.getItem('tmdb_api_key') || ''
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTheme();
        this.checkApiKeys();
        this.loadDefaultMovies();
    }

    setupEventListeners() {

        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.searchMovies());
        }
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.searchMovies();
            });
        }


        const apiSelect = document.getElementById('api-select');
        if (apiSelect) {
            apiSelect.addEventListener('change', () => {
                this.checkApiKeys();
            });
        }




        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortMovies(e.target.value);
            });
        }


        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.changePage(-1));
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.changePage(1));
        }


        const closeModal = document.getElementById('close-modal');
        const movieModal = document.getElementById('movie-modal');
        
        if (closeModal) {
            closeModal.addEventListener('click', () => this.closeModal());
        }
        if (movieModal) {
            movieModal.addEventListener('click', (e) => {
                if (e.target.id === 'movie-modal') this.closeModal();
            });
        }


        this.setupStarRating();


        const submitReview = document.getElementById('submit-review');
        if (submitReview) {
            submitReview.addEventListener('click', () => this.submitReview());
        }


        const saveApiKey = document.getElementById('save-api-key');
        const apiKeyInput = document.getElementById('api-key-input');
        
        if (saveApiKey) {
            saveApiKey.addEventListener('click', () => this.saveApiKey());
        }
        if (apiKeyInput) {
            apiKeyInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.saveApiKey();
            });
        }


        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                this.closeApiKeyModal();
            }
        });
    }

    setupStarRating() {

        const starRating = document.getElementById('star-rating');
        if (starRating) {
            const stars = starRating.querySelectorAll('.star');
            stars.forEach(star => {

                star.replaceWith(star.cloneNode(true));
            });
            

            const newStars = starRating.querySelectorAll('.star');
            newStars.forEach(star => {
                star.addEventListener('click', (e) => this.setRating(e.target.dataset.rating));
                star.addEventListener('mouseenter', (e) => this.highlightStars(e.target.dataset.rating));
            });
            
            starRating.addEventListener('mouseleave', () => this.resetStars());
        }
    }

    checkApiKeys() {
        const apiSelect = document.getElementById('api-select');
        if (!apiSelect) {
            console.warn('API selector not found, defaulting to OMDB');
            return this.apiKeys.omdb ? true : false;
        }
        
        const selectedApi = apiSelect.value;
        if (!this.apiKeys[selectedApi]) {
            this.showApiKeyModal();
            return false;
        }
        return true;
    }

    async loadDefaultMovies() {

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.executeDefaultLoad(), 500);
            });
        } else {
            setTimeout(() => this.executeDefaultLoad(), 500);
        }
    }

    async executeDefaultLoad() {
        try {
            if (this.checkApiKeys()) {

                const indianMovies = [
                    'Dangal', 'Baahubali', 'RRR', '3 Idiots', 'PK', 
                    'Lagaan', 'Taare Zameen Par', 'Zindagi Na Milegi Dobara',
                    'Queen', 'Andhadhun', 'Article 15', 'Pink', 'Gully Boy',
                    'Super 30', 'Uri', 'Padmaavat', 'Bajrangi Bhaijaan', 'Sultan',
                    'Toilet Ek Prem Katha', 'Hindi Medium', 'Bareilly Ki Barfi', 'Stree',
                    'Tumhari Sulu', 'Newton', 'Raazi', 'Badhaai Ho', 'Ayushmann Khurrana',
                    'Sholay', 'Mughal E Azam', 'Dilwale Dulhania Le Jayenge', 'Kuch Kuch Hota Hai',
                    'Kabhi Khushi Kabhie Gham', 'My Name is Khan', 'Chak De India', 'Rang De Basanti',
                    'Lage Raho Munna Bhai', 'Munna Bhai M.B.B.S.', 'Dil Chahta Hai', 'Rock On'
                ];
                
                await this.loadMultipleMovies(indianMovies);
            }
        } catch (error) {
            console.error('Error in executeDefaultLoad:', error);
        }
    }

    async loadMultipleMovies(movieTitles) {
        try {
            this.showLoading();
            

            const featuredText = document.querySelector('.featured-text span');
            if (featuredText) {
                featuredText.textContent = 'Loading 20 featured Indian movies...';
            }

            const allMovies = [];
            let loadedCount = 0;
            const maxMovies = 20;


            const batchSize = 5;
            for (let i = 0; i < movieTitles.length && allMovies.length < maxMovies; i += batchSize) {
                const batch = movieTitles.slice(i, i + batchSize);
                
                const batchPromises = batch.map(async (movieTitle) => {
                    try {
                        if (allMovies.length >= maxMovies) return null;
                        
                        const selectedApi = document.getElementById('api-select').value;
                        let movieData = null;
                        
                        if (selectedApi === 'omdb') {
                            const response = await fetch(`https://www.omdbapi.com/?apikey=${this.apiKeys.omdb}&t=${encodeURIComponent(movieTitle)}&plot=full`);
                            const data = await response.json();
                            if (data.Response === 'True') {
                                movieData = this.formatOMDBMovie(data);
                            }
                        } else {

                            const searchResponse = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${this.apiKeys.tmdb}&query=${encodeURIComponent(movieTitle)}`);
                            const searchData = await searchResponse.json();
                            if (searchData.results && searchData.results.length > 0) {
                                const movieId = searchData.results[0].id;
                                const detailResponse = await fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${this.apiKeys.tmdb}&append_to_response=credits`);
                                const details = await detailResponse.json();
                                movieData = this.formatTMDBMovie(details);
                            }
                        }
                        
                        if (movieData) {
                            loadedCount++;

                            if (featuredText) {
                                featuredText.textContent = `Loading featured movies... (${loadedCount}/${maxMovies})`;
                            }

                            const progressFill = document.querySelector('.progress-fill');
                            if (progressFill) {
                                const percentage = (loadedCount / maxMovies) * 100;
                                progressFill.style.width = `${percentage}%`;
                            }
                        }
                        
                        return movieData;
                    } catch (error) {
                        console.error(`Error loading movie ${movieTitle}:`, error);
                        return null;
                    }
                });

                const batchResults = await Promise.all(batchPromises);
                const validMovies = batchResults.filter(movie => movie !== null);
                allMovies.push(...validMovies);


                if (i + batchSize < movieTitles.length && allMovies.length < maxMovies) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }


            if (allMovies.length < maxMovies) {
                const backupSearches = ['bollywood', 'hindi', 'indian'];
                for (const searchTerm of backupSearches) {
                    if (allMovies.length >= maxMovies) break;
                    
                    try {
                        const additionalMovies = await this.searchForMoreMovies(searchTerm, maxMovies - allMovies.length);
                        allMovies.push(...additionalMovies);
                    } catch (error) {
                        console.error('Error in backup search:', error);
                    }
                }
            }


            this.currentMovies = allMovies.slice(0, maxMovies);
            this.displayMovies(this.currentMovies);
            this.showResults();
            this.hideWelcomeSection();


            const resultsHeader = document.querySelector('.results-header h2');
            if (resultsHeader) {
                resultsHeader.innerHTML = `🎬 Featured Indian Cinema Collection (${this.currentMovies.length} movies)`;
            }

            this.showNotification(`Loaded ${this.currentMovies.length} featured Indian movies!`, 'success');

        } catch (error) {
            console.error('Error loading default movies:', error);
            this.hideLoading();
            this.showNotification('Error loading featured movies. Try searching manually.', 'error');
        }
    }

    async searchForMoreMovies(searchTerm, maxNeeded) {
        try {
            const selectedApi = document.getElementById('api-select').value;
            let movies = [];
            
            if (selectedApi === 'omdb') {
                const response = await fetch(`https://www.omdbapi.com/?apikey=${this.apiKeys.omdb}&s=${encodeURIComponent(searchTerm)}&type=movie`);
                const data = await response.json();
                
                if (data.Response === 'True' && data.Search) {
                    const moviePromises = data.Search.slice(0, maxNeeded).map(async (movie) => {
                        try {
                            const detailResponse = await fetch(`https://www.omdbapi.com/?apikey=${this.apiKeys.omdb}&i=${movie.imdbID}&plot=full`);
                            const details = await detailResponse.json();
                            return details.Response === 'True' ? this.formatOMDBMovie(details) : null;
                        } catch (error) {
                            return this.formatOMDBMovie(movie);
                        }
                    });
                    
                    const results = await Promise.all(moviePromises);
                    movies = results.filter(movie => movie !== null);
                }
            }
            
            return movies;
        } catch (error) {
            console.error('Error in searchForMoreMovies:', error);
            return [];
        }
    }

    showApiKeyModal() {
        const modal = document.getElementById('api-key-modal');
        const input = document.getElementById('api-key-input');
        
        if (modal) {
            modal.style.display = 'flex';
        }
        if (input) {
            input.focus();
        }
    }

    closeApiKeyModal() {
        const modal = document.getElementById('api-key-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    saveApiKey() {
        const apiKeyInput = document.getElementById('api-key-input');
        const apiSelect = document.getElementById('api-select');
        
        if (!apiKeyInput || !apiSelect) {
            this.showNotification('Error accessing form elements', 'error');
            return;
        }
        
        const apiKey = apiKeyInput.value.trim();
        const selectedApi = apiSelect.value;
        
        if (apiKey) {
            this.apiKeys[selectedApi] = apiKey;
            localStorage.setItem(`${selectedApi}_api_key`, apiKey);
            this.closeApiKeyModal();
            apiKeyInput.value = '';
            this.showNotification('API Key saved successfully!', 'success');
        } else {
            this.showNotification('Please enter a valid API key', 'error');
        }
    }

    async searchMovies(page = 1) {
        const searchTerm = document.getElementById('search-input').value.trim();
        const selectedApi = document.getElementById('api-select').value;
        
        if (!searchTerm) {
            this.showNotification('Please enter a movie name to search', 'error');
            return;
        }

        if (!this.apiKeys[selectedApi]) {
            this.showApiKeyModal();
            return;
        }

        this.currentSearchTerm = searchTerm;
        this.currentPage = page;
        
        this.showLoading();
        this.hideResults();

        try {
            let movies = [];
            if (selectedApi === 'omdb') {
                movies = await this.searchOMDB(searchTerm, page);
            } else {
                movies = await this.searchTMDB(searchTerm, page);
            }

            this.currentMovies = movies;
            this.displayMovies(movies);
            this.showResults();
            this.hideWelcomeSection();
        } catch (error) {
            console.error('Search error:', error);
            let errorMessage = 'Failed to fetch movies. ';
            
            if (error.message.includes('CORS')) {
                errorMessage += 'CORS error - try running from a local server or use a CORS proxy.';
            } else if (error.message.includes('network')) {
                errorMessage += 'Network error - check your internet connection.';
            } else if (error.message.includes('HTTP error')) {
                errorMessage += 'API request failed - check your API key.';
            } else {
                errorMessage += error.message || 'Please check your API key and try again.';
            }
            
            this.showNotification(errorMessage, 'error');
            this.hideLoading();
        }
    }

    async searchOMDB(searchTerm, page) {
        try {
            const url = `https://www.omdbapi.com/?apikey=${this.apiKeys.omdb}&s=${encodeURIComponent(searchTerm)}&page=${page}`;
            console.log('Fetching from URL:', url);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('OMDB Response:', data);
            
            if (data.Response === 'False') {
                throw new Error(data.Error || 'No movies found');
            }

            const movies = await Promise.all(
                data.Search.map(async (movie) => {
                    try {
                        const detailUrl = `https://www.omdbapi.com/?apikey=${this.apiKeys.omdb}&i=${movie.imdbID}&plot=full`;
                        const detailResponse = await fetch(detailUrl);
                        if (detailResponse.ok) {
                            const details = await detailResponse.json();
                            return this.formatOMDBMovie(details);
                        } else {
                            return this.formatOMDBMovie(movie);
                        }
                    } catch (error) {
                        console.error('Error fetching movie details:', error);
                        return this.formatOMDBMovie(movie);
                    }
                })
            );

            return movies;
        } catch (error) {
            console.error('OMDB API Error:', error);
            throw error;
        }
    }

    async searchTMDB(searchTerm, page) {
        const response = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${this.apiKeys.tmdb}&query=${encodeURIComponent(searchTerm)}&page=${page}`);
        const data = await response.json();
        
        if (!data.results || data.results.length === 0) {
            throw new Error('No movies found');
        }

        const movies = await Promise.all(
            data.results.map(async (movie) => {
                try {
                    const detailResponse = await fetch(`https://api.themoviedb.org/3/movie/${movie.id}?api_key=${this.apiKeys.tmdb}&append_to_response=credits`);
                    const details = await detailResponse.json();
                    return this.formatTMDBMovie(details);
                } catch (error) {
                    console.error('Error fetching movie details:', error);
                    return this.formatTMDBMovie(movie);
                }
            })
        );

        return movies;
    }

    formatOMDBMovie(movie) {
        return {
            id: movie.imdbID || movie.Title,
            title: movie.Title,
            year: movie.Year,
            genre: movie.Genre || 'N/A',
            runtime: movie.Runtime || 'N/A',
            director: movie.Director || 'N/A',
            actors: movie.Actors || 'N/A',
            plot: movie.Plot || 'Plot not available',
            poster: movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image',
            imdbRating: movie.imdbRating || 'N/A',
            type: movie.Type,
            source: 'omdb'
        };
    }

    formatTMDBMovie(movie) {
        const director = movie.credits?.crew?.find(person => person.job === 'Director')?.name || 'N/A';
        const cast = movie.credits?.cast?.slice(0, 5).map(actor => actor.name).join(', ') || 'N/A';
        
        return {
            id: movie.id || movie.title,
            title: movie.title || movie.original_title,
            year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A',
            genre: movie.genres?.map(g => g.name).join(', ') || 'N/A',
            runtime: movie.runtime ? `${movie.runtime} min` : 'N/A',
            director: director,
            actors: cast,
            plot: movie.overview || 'Plot not available',
            poster: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/300x450?text=No+Image',
            imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A',
            type: 'movie',
            source: 'tmdb'
        };
    }

    displayMovies(movies) {
        const movieGrid = document.getElementById('movie-grid');
        movieGrid.innerHTML = '';

        if (movies.length === 0) {
            this.showNoResults();
            return;
        }

        movies.forEach(movie => {
            const movieCard = this.createMovieCard(movie);
            movieGrid.appendChild(movieCard);
        });

        this.hideLoading();
    }

    createMovieCard(movie) {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.addEventListener('click', () => this.showMovieDetails(movie));

        const userRating = this.getUserRating(movie.id);
        const ratingBadge = userRating ? `<div class="user-rating-badge">${userRating}★</div>` : '';

        card.innerHTML = `
            ${ratingBadge}
            <div class="movie-poster-container">
                <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'">
            </div>
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-meta">
                    <span class="meta-item">${movie.year}</span>
                    <span class="meta-item">${movie.imdbRating}⭐</span>
                </div>
                <p class="movie-plot">${movie.plot}</p>
            </div>
        `;

        return card;
    }

    showMovieDetails(movie) {
        this.currentMovieId = movie.id;
        

        const modalElements = {
            'modal-poster': movie.poster,
            'modal-title': movie.title,
            'modal-year': movie.year,
            'modal-runtime': movie.runtime,
            'modal-genre': movie.genre,
            'modal-imdb-rating': `${movie.imdbRating}⭐`,
            'modal-plot': movie.plot,
            'modal-director': movie.director,
            'modal-actors': movie.actors
        };

        Object.entries(modalElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                if (id === 'modal-poster') {
                    element.src = value;
                } else {
                    element.textContent = value;
                }
            }
        });


        this.setupStarRating();


        this.loadUserRating(movie.id);
        this.loadUserReviews(movie.id);


        const modal = document.getElementById('movie-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal() {
        const modal = document.getElementById('movie-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.classList.add('hidden');
        }
        document.body.style.overflow = 'auto';
        

        const reviewInput = document.getElementById('review-input');
        if (reviewInput) {
            reviewInput.value = '';
        }
        this.resetStars();
    }

    setRating(rating) {
        if (!this.currentMovieId) return;
        
        const movieData = this.getMovieData(this.currentMovieId);
        movieData.userRating = parseInt(rating);
        this.saveMovieData(this.currentMovieId, movieData);
        
        this.updateStars(rating);
        document.getElementById('rating-text').textContent = `You rated this movie ${rating} star${rating > 1 ? 's' : ''}`;
        
        this.showNotification('Rating saved!', 'success');
    }

    highlightStars(rating) {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    updateStars(rating) {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    resetStars() {
        if (!this.currentMovieId) return;
        
        const userRating = this.getUserRating(this.currentMovieId);
        if (userRating) {
            this.updateStars(userRating);
        } else {
            document.querySelectorAll('.star').forEach(star => star.classList.remove('active'));
        }
    }

    loadUserRating(movieId) {
        const userRating = this.getUserRating(movieId);
        if (userRating) {
            this.updateStars(userRating);
            document.getElementById('rating-text').textContent = `You rated this movie ${userRating} star${userRating > 1 ? 's' : ''}`;
        } else {
            document.getElementById('rating-text').textContent = 'Click stars to rate';
        }
    }

    submitReview() {
        if (!this.currentMovieId) return;
        
        const reviewText = document.getElementById('review-input').value.trim();
        if (!reviewText) {
            this.showNotification('Please write a review before submitting', 'error');
            return;
        }

        const movieData = this.getMovieData(this.currentMovieId);
        const review = {
            id: Date.now(),
            text: reviewText,
            rating: movieData.userRating || 0,
            date: new Date().toISOString()
        };

        movieData.reviews = movieData.reviews || [];
        movieData.reviews.push(review);
        this.saveMovieData(this.currentMovieId, movieData);

        document.getElementById('review-input').value = '';
        this.loadUserReviews(this.currentMovieId);
        this.showNotification('Review submitted successfully!', 'success');
    }

    loadUserReviews(movieId) {
        const movieData = this.getMovieData(movieId);
        const reviewsList = document.getElementById('reviews-list');
        
        if (!movieData.reviews || movieData.reviews.length === 0) {
            reviewsList.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No reviews yet. Be the first to review!</p>';
            return;
        }

        reviewsList.innerHTML = '';
        movieData.reviews.forEach(review => {
            const reviewElement = this.createReviewElement(review);
            reviewsList.appendChild(reviewElement);
        });
    }

    createReviewElement(review) {
        const reviewDiv = document.createElement('div');
        reviewDiv.className = 'review-item';
        
        const starsHtml = Array.from({length: 5}, (_, i) => 
            `<span class="star ${i < review.rating ? 'active' : ''}"">★</span>`
        ).join('');

        const reviewDate = new Date(review.date).toLocaleDateString();

        reviewDiv.innerHTML = `
            <div class="review-actions">
                <button class="review-action-btn edit" onclick="cineReview.editReview(${review.id})" title="Edit Review">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="review-action-btn delete" onclick="cineReview.deleteReview(${review.id})" title="Delete Review">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="review-rating">${starsHtml}</div>
            <p class="review-text">${review.text}</p>
            <p class="review-date">Reviewed on ${reviewDate}</p>
        `;

        return reviewDiv;
    }

    editReview(reviewId) {
        const movieData = this.getMovieData(this.currentMovieId);
        const review = movieData.reviews.find(r => r.id === reviewId);
        
        if (review) {
            document.getElementById('review-input').value = review.text;
            if (review.rating) {
                this.updateStars(review.rating);
            }
            

            this.deleteReview(reviewId, false);
            this.showNotification('Review loaded for editing', 'info');
        }
    }

    deleteReview(reviewId, showNotification = true) {
        const movieData = this.getMovieData(this.currentMovieId);
        movieData.reviews = movieData.reviews.filter(r => r.id !== reviewId);
        this.saveMovieData(this.currentMovieId, movieData);
        
        this.loadUserReviews(this.currentMovieId);
        if (showNotification) {
            this.showNotification('Review deleted', 'success');
        }
    }

    sortMovies(sortBy) {
        if (!this.currentMovies.length) return;

        let sortedMovies = [...this.currentMovies];

        switch (sortBy) {
            case 'year':
                sortedMovies.sort((a, b) => (b.year || 0) - (a.year || 0));
                break;
            case 'rating':
                sortedMovies.sort((a, b) => {
                    const ratingA = parseFloat(a.imdbRating) || 0;
                    const ratingB = parseFloat(b.imdbRating) || 0;
                    return ratingB - ratingA;
                });
                break;
            case 'title':
                sortedMovies.sort((a, b) => a.title.localeCompare(b.title));
                break;
            default:

                break;
        }

        this.displayMovies(sortedMovies);
    }

    changePage(direction) {
        const newPage = this.currentPage + direction;
        if (newPage < 1) return;
        
        this.searchMovies(newPage);
        this.updatePagination();
    }

    updatePagination() {
        document.getElementById('page-info').textContent = `Page ${this.currentPage}`;
        document.getElementById('prev-btn').disabled = this.currentPage <= 1;
    }


    getMovieData(movieId) {
        const data = localStorage.getItem(`movie_${movieId}`);
        return data ? JSON.parse(data) : {};
    }

    saveMovieData(movieId, data) {
        localStorage.setItem(`movie_${movieId}`, JSON.stringify(data));
    }

    getUserRating(movieId) {
        const movieData = this.getMovieData(movieId);
        return movieData.userRating || null;
    }


    loadTheme() {

        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.removeItem('theme');
    }


    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }

    showResults() {
        document.getElementById('results-header').classList.remove('hidden');
        document.getElementById('pagination').classList.remove('hidden');
        document.getElementById('no-results').classList.add('hidden');
        this.updatePagination();
    }

    hideResults() {
        document.getElementById('results-header').classList.add('hidden');
        document.getElementById('pagination').classList.add('hidden');
        document.getElementById('no-results').classList.add('hidden');
    }

    showNoResults() {
        document.getElementById('no-results').classList.remove('hidden');
        this.hideLoading();
    }

    hideWelcomeSection() {
        const welcomeSection = document.getElementById('welcome-section');
        if (welcomeSection) {
            welcomeSection.style.display = 'none';
        }
    }

    showWelcomeSection() {
        const welcomeSection = document.getElementById('welcome-section');
        if (welcomeSection) {
            welcomeSection.style.display = 'block';
        }
    }

    showNotification(message, type = 'info') {

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? 'var(--accent-color)' : 'var(--secondary-color)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;


        document.body.appendChild(notification);


        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}


const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyles);


let cineReview;


function initializeApp() {
    if (!cineReview) {
        cineReview = new CineReview();
        window.cineReview = cineReview;
        console.log('CineReview application initialized successfully');
    }
}


if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {

    initializeApp();
}