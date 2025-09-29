# CineReview - Movie Review Platform

A dynamic web application for searching movies, viewing details, rating films, and writing reviews. Built with vanilla HTML, CSS, and JavaScript using OMDB and TMDB APIs with Local Storage for data persistence.

## Features

### 🔍 Search Functionality
- Real-time movie search using OMDB or TMDB API
- Dynamic results display with movie posters, titles, years, and ratings
- Responsive grid layout for search results

### 🎬 Movie Details
- Comprehensive movie information modal
- Poster, title, year, genre, runtime, director, cast, and plot
- IMDb ratings and movie details

### ⭐ Rating System
- Interactive 5-star rating system
- Visual feedback with hover effects
- Persistent ratings stored in Local Storage

### 📝 Review System
- Write detailed movie reviews
- Edit and delete existing reviews
- Review history with timestamps
- All reviews saved locally

### 🎨 User Interface
- Clean, modern responsive design
- Light/Dark theme toggle
- Smooth animations and transitions
- Mobile-friendly layout

### 📊 Additional Features
- Sort movies by year, rating, title, or relevance
- Pagination for search results
- API key management
- Error handling and notifications

## Setup Instructions

### 1. Get API Keys

**OMDB API (Recommended for beginners):**
1. Visit [OMDB API](http://www.omdbapi.com/apikey.aspx)
2. Sign up for a free account
3. Get your API key

**TMDB API (More detailed data):**
1. Visit [TMDB](https://www.themoviedb.org/settings/api)
2. Create an account
3. Request an API key

### 2. Installation

1. **Clone or download this repository**
   ```bash
   git clone [your-repo-url]
   cd cinereview
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

3. **Enter your API key**
   - On first launch, you'll be prompted to enter your API key
   - Choose OMDB or TMDB from the selector
   - Enter your API key and save

### 3. Usage

1. **Search Movies**: Type a movie name and click search or press Enter
2. **View Details**: Click on any movie card to see detailed information
3. **Rate Movies**: Click stars (1-5) in the movie detail modal
4. **Write Reviews**: Add your thoughts in the review text area
5. **Manage Reviews**: Edit or delete your reviews using the action buttons
6. **Toggle Theme**: Use the theme button in the header
7. **Sort Results**: Use the sort dropdown to organize search results

## File Structure

```
cinereview/
│
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # Application logic and API integration
├── README.md           # This file
└── assets/             # Folder for additional assets (icons, images)
```

## Technology Stack

- **HTML5**: Semantic structure
- **CSS3**: Modern styling with CSS variables, Grid, Flexbox
- **JavaScript (ES6+)**: Application logic, API calls, DOM manipulation
- **Local Storage**: Data persistence for ratings and reviews
- **Font Awesome**: Icons
- **OMDB/TMDB API**: Movie data source

## API Integration

### OMDB API Format
```javascript
// Search: https://www.omdbapi.com/?apikey=[KEY]&s=[SEARCH_TERM]
// Details: https://www.omdbapi.com/?apikey=[KEY]&i=[IMDB_ID]
```

### TMDB API Format
```javascript
// Search: https://api.themoviedb.org/3/search/movie?api_key=[KEY]&query=[SEARCH_TERM]
// Details: https://api.themoviedb.org/3/movie/[ID]?api_key=[KEY]
```

## Local Storage Schema

```javascript
// Movie ratings and reviews
{
  "movie_[MOVIE_ID]": {
    "userRating": 4,
    "reviews": [
      {
        "id": 1640995200000,
        "text": "Great movie!",
        "rating": 4,
        "date": "2023-12-31T23:00:00.000Z"
      }
    ]
  }
}

// API Keys
{
  "omdb_api_key": "your_omdb_key",
  "tmdb_api_key": "your_tmdb_key",
  "theme": "dark"
}
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Future Enhancements

- [ ] User accounts and cloud sync
- [ ] Social sharing features
- [ ] Watchlist functionality
- [ ] Movie recommendations
- [ ] Advanced filtering options
- [ ] Export reviews to PDF/CSV
- [ ] Offline mode support
- [ ] Progressive Web App features

## License

This project is open source and available under the [MIT License](LICENSE).

## Troubleshooting

### Common Issues

**API Key Not Working:**
- Verify your API key is correct
- Check if you've exceeded rate limits
- Ensure you're using the right API (OMDB vs TMDB)

**Movies Not Loading:**
- Check your internet connection
- Verify API key is saved correctly
- Look at browser console for error messages

**Reviews Not Saving:**
- Ensure Local Storage is enabled in your browser
- Check if you're in private/incognito mode
- Clear browser cache and try again

**Mobile Display Issues:**
- Ensure viewport meta tag is present
- Test in different mobile browsers
- Check CSS media queries

### Getting Help

If you encounter issues:
1. Check the browser console for errors
2. Verify your API keys are valid
3. Test with different movies
4. Try clearing Local Storage
5. Open an issue in the repository

## Credits

- Movie data provided by [OMDB API](http://www.omdbapi.com/) and [TMDB](https://www.themoviedb.org/)
- Icons by [Font Awesome](https://fontawesome.com/)
- Built with love for movie enthusiasts! 🎬