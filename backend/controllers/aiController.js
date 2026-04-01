const { Club } = require('../models');
const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.askAI = async (req, res) => {
  try {
    const { clubId, content } = req.body;
    
    const club = await Club.findByPk(clubId);
    if (!club) return res.status(404).json({ message: 'Клуб табылмады' });

    let aiResponseText = '';

    if (process.env.GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

      const prompt = `Сен "${club.name}" атты клубтың ресми көмекшісісің. 
      Клуб туралы мәлімет: ${club.description}. 
      Пайдаланушының сұрағына осы мәліметтер негізінде, қазақ тілінде, сыпайы әрі қысқаша жауап бер. 
      Пайдаланушы сұрағы: ${content}`;

      const result = await model.generateContent(prompt);
      aiResponseText = result.response.text();
    } else {
      aiResponseText = `Бұл жүйелік хабарлама. AI қосылуы үшін бэкендтегі .env файлына GEMINI_API_KEY жазуыңыз керек. "${club.name}" клубы туралы сұрағыңызды қабылдадым: ${content}`;
    }

    res.status(200).json({ answer: aiResponseText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};