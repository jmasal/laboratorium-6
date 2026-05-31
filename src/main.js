import './style.css';
import dayjs from 'dayjs';

const SUPABASE_URL = "https://zzsphnilozigvjabccos.supabase.co"; 
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6c3Bobmlsb3ppZ3ZqYWJjY29zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMzUzNjQsImV4cCI6MjA5NTgxMTM2NH0.CuU7HDhlKjaSzdeUYtxCYKvrSANjYT3smxIP53_z1Dk"; 

const articlesList = document.getElementById('articlesList');
const articleForm = document.getElementById('articleForm');
const sortSelect = document.getElementById('sortSelect');

async function fetchArticles() {
  const sortQuery = sortSelect ? sortSelect.value : '&order=created_at.desc';
  const url = `${SUPABASE_URL}/rest/v1/article?select=*${sortQuery}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error('Błąd podczas pobierania danych z Supabase');
    }

    const articles = await response.json();
    renderArticles(articles);
  } catch (error) {
    console.error('fetchArticles error:', error);
    if (articlesList) {
      articlesList.innerHTML = `<p class="text-center text-red-500 py-4">Nie udało się załadować artykułów.</p>`;
    }
  }
}

function renderArticles(articles) {
  if (!articlesList) return;

  if (articles.length === 0) {
    articlesList.innerHTML = `<p class="text-center text-gray-500 py-4">Brak artykułów do wyświetlenia.</p>`;
    return;
  }

  articlesList.innerHTML = articles.map(article => {
    const formattedDate = dayjs(article.created_at).format('DD-MM-YYYY');
    const tagsHTML = article.tags && article.tags.length > 0
      ? article.tags.map(tag => `<span class="bg-blue-100 text-blue-800 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded">${tag}</span>`).join('')
      : '';

    return `
      <article class="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
        <div class="flex justify-between items-start mb-2">
          <h2 class="text-2xl font-bold text-gray-900">${article.title}</h2>
          <span class="text-sm text-gray-500">${formattedDate}</span>
        </div>
        <h3 class="text-md italic text-gray-600 mb-4">${article.subtitle}</h3>
        <p class="text-gray-700 whitespace-pre-line mb-4">${article.content}</p>
        <div class="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
          <span class="text-sm font-medium text-gray-600">Autor: <span class="text-gray-900">${article.author}</span></span>
          <div class="flex flex-wrap">${tagsHTML}</div>
        </div>
      </article>
    `;
  }).join('');
}

if (articleForm) {
  articleForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value;
    const subtitle = document.getElementById('subtitle').value;
    const author = document.getElementById('author').value;
    const content = document.getElementById('content').value;
    const createdAtValue = document.getElementById('createdAt') ? document.getElementById('createdAt').value : '';
    const tagsValue = document.getElementById('tags') ? document.getElementById('tags').value : '';

    const newArticle = {
      title,
      subtitle,
      author,
      content,
      is_published: true
    };

    if (createdAtValue) {
      newArticle.created_at = dayjs(createdAtValue).toISOString();
    }

    if (tagsValue) {
      newArticle.tags = tagsValue.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    } else {
      newArticle.tags = [];
    }

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/article`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(newArticle)
      });

      if (!response.ok) {
        const errData = await response.json();
        if (errData.message && errData.message.includes('unique')) {
          alert('Błąd: Artykuł o takim tytule już istnieje w bazie! (Tytuł musi być unikalny)');
        } else {
          throw new Error('Błąd serwera podczas dodawania wpisu');
        }
        return;
      }

      articleForm.reset();
      fetchArticles();
      alert('Artykuł został pomyślnie dodany do bazy Supabase!');

    } catch (error) {
      console.error('Błąd wysyłania:', error);
      alert('Wystąpił błąd podczas dodawania nowego artykułu.');
    }
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', fetchArticles);
}

fetchArticles();