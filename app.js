const express = require('express');
const path = require('path');
const fs = require('fs');
const exphbs = require('express-handlebars');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const hbs = exphbs.create({
  extname: '.hbs',
  helpers: {
    highlightIfBlank: function(metascore, options) {
      if (!metascore || metascore === 'N/A') {
        return new hbs.handlebars.SafeString(
          '<tr style="background-color: yellow;">' + options.fn(this) + '</tr>'
        );
      } else {
        return options.fn(this);
      }
    }
  }
});

app.engine('.hbs', hbs.engine);
app.set('view engine', '.hbs');

let movieData = [];
const dataPath = path.join(__dirname, 'movieData.json');
fs.readFile(dataPath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error loading JSON file', err);
  } else {
    try {
      movieData = JSON.parse(data);
    } catch (parseError) {
      console.error('Error parsing JSON:', parseError);
    }
  }
});

// Home page
app.get('/', (req, res) => {
  res.render('index', { title: 'Express - Assignment 2' });
});

// Step 6: Route to get all data
app.get('/data', (req, res) => {
  res.render('data', { movies: movieData });
});

// Step 6: Route to get specific movie by index
app.get('/data/movie/:index', (req, res) => {
  const index = parseInt(req.params.index);
  if (isNaN(index) || index < 0 || index >= movieData.length) {
    return res.render('error', { title: 'Error', message: 'Invalid index' });
  }
  res.render('movie', { movie: movieData[index], index });
});

// Step 6: Search by title
app.get('/data/search/title', (req, res) => {
  const titleQuery = req.query.movie_title;
  if (!titleQuery) {
    return res.render('search');
  }
  const matches = movieData.filter(m =>
    m.Title && m.Title.toLowerCase().includes(titleQuery.toLowerCase())
  );
  res.render('search', { movies: matches, query: titleQuery });
});

// Step 7: /allData - Show all movies
app.get('/allData', (req, res) => {
  res.render('data', { movies: movieData });
});

// Step 8: /allDataNoBlank - Filter out blank metascore
app.get('/allDataNoBlank', (req, res) => {
  const filtered = movieData.filter(m => m.Metascore && m.Metascore !== '');
  res.render('data', { movies: filtered });
});

// Step 9: /allDataHighlight - Highlight blank metascore
app.get('/allDataHighlight', (req, res) => {
  res.render('dataHighlight', { movies: movieData });
});

// Error handling
app.use((req, res) => {
  res.status(404).render('error', { title: 'Error', message: 'Page Not Found' });
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
