const axios = require('axios');

const generateText = async (req, res) => {

  try {

    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        message: 'Prompt required',
      });
    }

   const response = await axios.post(
  'https://openrouter.ai/api/v1/chat/completions',
  {
    model: 'meta-llama/llama-3-8b-instruct',

    messages: [
      {
        role: 'user',
        content: `Answer clearly: ${prompt}`,
      },
    ],

    temperature: 0.7, 
  },
  {
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    httpsAgent: new (require('https').Agent)({
      rejectUnauthorized: false,
    }),
  }
);
``

    // ✅ DEBUG LOG (KEEP THIS TEMP)
    console.log(
      '✅ FULL OPENROUTER RESPONSE:',
      JSON.stringify(response.data, null, 2)
    );

    let aiText =
      response.data?.choices?.[0]?.message?.content;

    // ✅ FALLBACK IF EMPTY
    if (!aiText) {
      aiText = 'AI did not return any response. Please try again.';
    }

    return res.json({
      success: true,
      source: 'openrouter',
      data: aiText, // ✅ FIXED
    });

  } catch (error) {

    console.log(
      '🔥 OpenRouter Error:',
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: 'AI service error',
    });
  }
};

module.exports = { generateText };