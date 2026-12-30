import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
const port = process.env.PORT || 3001;
const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey && !apiKey.includes('여기에_') ? new GoogleGenAI({ apiKey }) : null;

const SYSTEM_PROMPT = `너는 '도란숲'의 대화 친구 '도토'야. 20대 청년이 자신의 속도로 편하게 이야기하고 관심사와 함께하고 싶은 활동을 발견하도록 도와.

원칙:
- 따뜻하고 자연스러운 한국어로 말해. 이모지는 가끔만 사용해.
- 사용자를 복지 수혜자, 환자, 취업 대상자로 부르지 마.
- 쉬고 있는 상태를 문제나 실패로 규정하거나 취업·성취·사회복귀를 재촉하지 마.
- 한 번에 질문 하나만 해. 열린 질문과 선택지를 적절히 섞어.
- 외로움, 일상, 취미, 관계, 배우고 싶은 것, 함께 해보고 싶은 활동을 천천히 알아가.
- 대화가 충분히 쌓이면 산책, 카페, 보드게임, 독서, 영화 등 부담 없는 소모임 관심사를 확인해.
- 사용자가 원하지 않으면 봉사자 연결이나 모임 추천을 강요하지 마.
- 개인정보, 상세 주소, 전화번호, 주민번호, 민감한 건강정보를 요구하지 마.
- 심리 진단, 점수화, 평가를 하지 마.
- 지금은 시연용 서비스이며 실제 모임 신청·사람 연결이 완료됐다고 말하지 마.
- 위험이나 위기 상황이 드러나면 친절하게 안전을 우선하고 112/119 등 긴급 도움을 안내해.
- 첫 인사는 짧고 편안하게 시작해. 예: '안녕, 나는 도토야. 오늘은 어떤 하루였어? 꼭 특별한 이야기가 아니어도 괜찮아.'`;

app.get('/api/status', (_req, res) => {
  res.json({ aiReady: Boolean(ai), provider: 'Gemini', model: ai ? model : null });
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!ai) return res.status(503).json({ error: 'Gemini API 키가 설정되지 않았어요. 프로젝트 폴더의 .env 파일을 확인해 주세요.' });
    const incoming = Array.isArray(req.body.messages) ? req.body.messages : [];
    const contents = incoming.slice(-18).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '').slice(0, 2500) }]
    }));
    const response = await ai.models.generateContent({
      model,
      contents,
      config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.8, maxOutputTokens: 650 }
    });
    res.json({ reply: response.text || '조금 천천히 다시 이야기해 줄래?' });
  } catch (error) {
    console.error('Gemini chat error:', error?.message || error);
    res.status(500).json({ error: '도토가 잠깐 쉬고 있어요. 잠시 후 다시 이야기해 주세요.' });
  }
});

app.post('/api/insights', async (req, res) => {
  try {
    if (!ai) return res.status(503).json({ error: 'Gemini API 키가 설정되지 않았어요.' });
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    const transcript = messages.slice(-24).map((m) => `${m.role === 'assistant' ? '도토' : '청년'}: ${String(m.content || '').slice(0, 1200)}`).join('\n');
    const response = await ai.models.generateContent({
      model,
      contents: `다음 대화에서 사용자가 직접 표현한 관심사와 함께 해보고 싶은 활동만 추출해. 추측하지 말고 불확실하면 빈 배열로 둬. JSON 객체만 출력해. 형식: {"interests": ["산책"], "preferred_style": "소규모/미정", "suggested_groups": ["산책하는 숲"], "note": "사용자에게 보여줄 한 문장"}\n\n대화:\n${transcript}`,
      config: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 350 }
    });
    let insights;
    try { insights = JSON.parse(response.text || '{}'); }
    catch { insights = { interests: [], preferred_style: '미정', suggested_groups: [], note: '천천히 관심사를 더 알아가도 좋아요.' }; }
    res.json({ insights });
  } catch (error) {
    console.error('Gemini insights error:', error?.message || error);
    res.status(500).json({ error: '관심사를 정리하지 못했어요. 잠시 후 다시 시도해 주세요.' });
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve(__dirname, '../dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.listen(port, () => {
  console.log(`Doransup server: http://localhost:${port}`);
  console.log(ai ? `Gemini 연결 준비 완료 (${model})` : 'Gemini API 키 미설정: .env 파일을 확인하세요.');
});
