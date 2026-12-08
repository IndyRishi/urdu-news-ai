const express = require('express');
const app = express();
const { Configuration, OpenAIApi } = require('openai');
const path = require('path');

require('dotenv').config();
const config = require('./config');

const apiKey = config.openaiApiKey;

const configuration = new Configuration({
  apiKey: apiKey,
});
const openai = new OpenAIApi(configuration);

app.use(express.static('public'));

app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(filePath);
});
app.get('/news', async (req, res) => {
  try {
    const apiKeyNews = config.newsapiApiKey;
    const fetch = await import('node-fetch');
    let date = new Date()
    let currentDate = date.toISOString().slice(0, 10).replace(String(parseInt(date.toISOString().slice(0, 10).split("-")[1])),String(parseInt(date.toISOString().slice(0, 10).split("-")[1][1])-1));
    const response = await fetch.default(`https://newsapi.org/v2/everything?q=ai&from=${currentDate}&sortBy=publishedAt&apiKey=${apiKeyNews}&language=en`);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.log('Error:', error);
    res.status(500).json({ error: 'An error occurred' });
  }
});

app.get('/ai', async (req, res) => {
  const message = req.query.message || '';

  try {
    const completion = await openai.createCompletion({
      model: 'text-davinci-003',
      prompt: message,
      max_tokens: 4000,
    });

    let response = completion.data.choices[0].text.trim();
    response = response.replace(/\\n/g, '\n'); // Replace "\\n" with actual line breaks

    res.send(response);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).send('An error occurred while processing the request.');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

